// src/app/api/cron/expiry-check/route.ts
//
// Daily cron (Vercel). Scans subscriptions and notifies via Telegram:
//   1) "expires in ~N hours" when 0 < timeLeft < 24h (per-user, deduped)
//   2) "expired"             when the furthest sub just lapsed (within 7d)
//
// In the subscription model, the relevant clock is the FURTHEST active
// subscription expiry (when the user fully loses access). We scan `subs:*`.
// A router lives on a plan of its own (lib/device-capacity.ts), so it has its
// own clock and its own reminders: a phone plan that runs on must not hide
// that the router is about to stop, and the other way round.
//
// Dedup flags (cleared once user has >1d again, so reminders re-arm):
//   expiry_notified_1d:{userId}, expiry_notified_1d_router:{userId}            TTL 7 days
//   expiry_notified_expired:{userId}, expiry_notified_expired_router:{userId}  TTL 30 days
//
// Auth: Vercel cron sends `Authorization: Bearer <CRON_SECRET>`.

import { NextRequest, NextResponse } from "next/server";
import { redis } from "@/lib/redis";
import { poolOfSub, type SlotPool } from "@/lib/device-capacity";
import { features } from "@/lib/features";
import type { Subscription } from "@/lib/subscriptions";
import { notifyChat } from "@/lib/bot-v2/notify";
import { safeEqual } from "@/lib/safe-compare";

const CRON_SECRET = process.env.CRON_SECRET || "";

const ONE_DAY_MS = 86400000;
const SEVEN_DAYS_MS = 7 * ONE_DAY_MS;

const POOLS: readonly SlotPool[] = ["device", "router"];

interface UserRecordLike {
  telegramId?: number | string;
}

interface Stats {
  scanned: number;
  notified_1d: number;
  notified_expired: number;
  cleared_flags: number;
  skipped: number;
  errors: number;
}

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (!CRON_SECRET || !safeEqual(authHeader ?? "", `Bearer ${CRON_SECRET}`)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = Date.now();
  const stats: Stats = {
    scanned: 0,
    notified_1d: 0,
    notified_expired: 0,
    cleared_flags: 0,
    skipped: 0,
    errors: 0,
  };

  let cursor: string | number = 0;

  do {
    const scanResult = (await redis.scan(cursor, {
      match: "subs:*",
      count: 200,
    })) as [string | number, string[]];
    const nextCursor: string | number = scanResult[0];
    const keys: string[] = scanResult[1];

    for (const key of keys) {
      stats.scanned++;
      try {
        const raw = await redis.get(key);
        if (!raw) {
          stats.skipped++;
          continue;
        }
        const subs: Subscription[] =
          typeof raw === "string" ? JSON.parse(raw) : (raw as Subscription[]);
        if (!Array.isArray(subs) || subs.length === 0) {
          stats.skipped++;
          continue;
        }

        const userId = key.replace("subs:", "");
        const chatId = await resolveChatId(userId);
        if (!chatId) {
          stats.skipped++;
          continue;
        }
        for (const pool of POOLS) await remind(pool, subs, userId, chatId, now, stats);
      } catch (e) {
        console.error(`[cron/expiry-check] error processing ${key}:`, e);
        stats.errors++;
      }
    }

    cursor = nextCursor;
  } while (Number(cursor) !== 0);

  console.log("[cron/expiry-check] done", stats);
  return NextResponse.json({ ok: true, stats, ts: now });
}

// ---- helpers ----

/** The reminders of one clock: the ordinary devices' plans, or the router's. */
async function remind(
  pool: SlotPool,
  all: readonly Subscription[],
  userId: string,
  chatId: number,
  now: number,
  stats: Stats,
): Promise<void> {
  const subs = all.filter((x) => poolOfSub(x.kind) === pool);
  if (subs.length === 0) return;
  // The furthest expiry, running or past: the moment these devices fully lose access.
  const msLeft = subs.reduce((m, x) => (x.expiresAt > m ? x.expiresAt : m), 0) - now;
  const router = pool === "router";
  const suffix = router ? "_router" : "";
  const soonKey = `expiry_notified_1d${suffix}:${userId}`;
  const endedKey = `expiry_notified_expired${suffix}:${userId}`;

  // 1 day before
  if (msLeft > 0 && msLeft < ONE_DAY_MS) {
    if (await redis.get(soonKey)) return;
    const hoursLeft = Math.max(1, Math.round(msLeft / 3600000));
    // Localized with a Renew button in bot v2 chats (lib/bot-v2/notify.ts).
    const ok = await notifyChat(chatId, userId, { kind: "expiring", hoursLeft, router }, build1dMessage(hoursLeft, router));
    if (ok) {
      await redis.set(soonKey, "1", { ex: 7 * 86400 });
      stats.notified_1d++;
    } else {
      stats.errors++;
    }
    return;
  }

  // Just expired (within 7 days)
  if (msLeft <= 0 && msLeft > -SEVEN_DAYS_MS) {
    if (await redis.get(endedKey)) return;
    const ok = await notifyChat(chatId, userId, { kind: "expired", router }, buildExpiredMessage(router));
    if (ok) {
      await redis.set(endedKey, "1", { ex: 30 * 86400 });
      stats.notified_expired++;
    } else {
      stats.errors++;
    }
    return;
  }

  // Plenty of time left → clear stale flags so next cycle re-arms.
  if (msLeft > ONE_DAY_MS) {
    const f1 = await redis.del(soonKey);
    const f2 = await redis.del(endedKey);
    if ((Number(f1) || 0) + (Number(f2) || 0) > 0) stats.cleared_flags++;
  }
}

async function resolveChatId(userId: string): Promise<number | null> {
  if (userId.startsWith("tg_")) {
    const id = Number(userId.replace("tg_", ""));
    return isNaN(id) || id <= 0 ? null : id;
  }
  const raw = await redis.get(`user:${userId}`);
  if (!raw) return null;
  const user: UserRecordLike =
    typeof raw === "string" ? JSON.parse(raw) : (raw as UserRecordLike);
  if (!user.telegramId) return null;
  const id = Number(user.telegramId);
  return isNaN(id) || id <= 0 ? null : id;
}

/** In place of "renew it" while the sale of the router plan is stopped. */
const ROUTER_NOT_ON_SALE = "This plan is not on sale right now, so it cannot be renewed. Plans for phones and computers do not cover a router.";

function build1dMessage(hoursLeft: number, router: boolean): string {
  if (router) {
    return [
      `⚠️ <b>Your router plan is ending soon</b>`,
      ``,
      `In ~${hoursLeft}h your router will be disconnected.`,
      features.routerOnSale ? `Renew the router plan to keep it running.` : ROUTER_NOT_ON_SALE,
    ].join("\n");
  }
  return [
    `⚠️ <b>Your subscription is ending soon</b>`,
    ``,
    `In ~${hoursLeft}h your devices will be disconnected.`,
    `Renew your plan to keep Kovra running.`,
  ].join("\n");
}

function buildExpiredMessage(router: boolean): string {
  if (router) {
    return [
      `🔴 <b>Router plan expired</b>`,
      ``,
      `Your router is now disconnected.`,
      features.routerOnSale ? `Renew the router plan to turn it back on automatically.` : ROUTER_NOT_ON_SALE,
    ].join("\n");
  }
  return [
    `🔴 <b>Subscription expired</b>`,
    ``,
    `Your devices are now disconnected.`,
    `Buy a plan to turn everything back on automatically.`,
  ].join("\n");
}
