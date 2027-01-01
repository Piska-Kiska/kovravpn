// src/app/api/vpn/create/route.ts
//
// The one place a device is created (bot v1 and v2, the web cabinet and the
// Mini App all call this route). Its UUID comes from the reserve that the PRO
// nodes load in advance (lib/uuid-pool.ts): `instant: true` in the answer
// means every country works at once; `instant: false` (a fresh UUID: the
// reserve had none that every node has confirmed) means the PRO countries
// follow within ~3 minutes, and the screens say so.
// tests/uuid-pool-guard.test.mjs keeps it the only way.
import { NextRequest, NextResponse } from "next/server";
import {
  getAccount,
  createAccount,
  getProfiles,
  addProfile,
  createProfileSubToken,
  getSubUrl,
  newDeviceType,
} from "@/lib/accounts";
import { buildVlessUrl } from "@/lib/xpanel";
import { getEnabledInbounds } from "@/lib/inbounds";
import { resolveInbound } from "@/lib/inbound-resolver";
import { addClientToStaticPanels } from "@/lib/kovra-servers-sync";
import { canCreateProfileAsync, syncAllExpiry, calcExpiryForUser } from "@/lib/balance";
import { authenticateRequest } from "@/lib/auth";
import { rateLimit, acquireLock } from "@/lib/ratelimit";
import { redis } from "@/lib/redis";
import { newPanelSubId } from "@/lib/panel-sub-id";
import { releaseTakenMark, takeDeviceUuid } from "@/lib/uuid-pool";
import { safeErrorText } from "@/lib/safe-error-text";
import { poolOfDevice } from "@/lib/device-capacity";
import { features } from "@/lib/features";

/** VLESS url из первой резолвящейся записи реестра (DE priority 0). */
async function buildPrimaryVlessUrl(uuid: string): Promise<string> {
  const entries = (await getEnabledInbounds()).filter(
    (e) => (e.protocol ?? "vless") === "vless"
  );
  for (const entry of entries) {
    const p = await resolveInbound(uuid, entry);
    if (!p) continue;
    const tag = (entry.flag ? `${entry.flag} ` : "") + entry.label;
    return buildVlessUrl(
      uuid,
      p.address,
      p.port,
      p.serverName,
      p.publicKey,
      p.shortId,
      p.spiderX,
      p.fingerprint,
      p.encryption,
      tag,
      p.flow || "xtls-rprx-vision"
    );
  }
  throw new Error("no resolvable inbound in registry");
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      userId?: string;
      deviceType?: unknown;
    };
    const deviceType = newDeviceType(body.deviceType, features.routerInstallUrl !== null);
    const pool = poolOfDevice(deviceType);

    const auth = await authenticateRequest(req, body);
    if (!auth.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = auth.userId;

    const rl = await rateLimit(`create:${userId}`, 5, 60);
    if (!rl.ok) {
      return NextResponse.json(
        { error: `Please wait ${rl.retryAfter}s` },
        { status: 429 }
      );
    }

    let account = await getAccount(userId);
    if (!account) account = await createAccount(userId);

    const unlock = await acquireLock(`user:${userId}`, 15);
    if (!unlock) {
      return NextResponse.json(
        { error: "Operation in progress, please wait" },
        { status: 429 }
      );
    }

    try {
      account = await getAccount(userId);
      if (!account) account = await createAccount(userId);
      const profiles = await getProfiles(userId);

      const check = await canCreateProfileAsync(userId, pool);
      if (!check.ok) {
        return NextResponse.json(
          { error: check.error, limit: true },
          { status: 403 }
        );
      }

      // After every check, so a refused request does not use up the reserve.
      const { uuid, instant } = await takeDeviceUuid();
      const email = `vpn_${userId}_${Date.now()}`;
      // Random, not the e-mail: the panels serve a client's config at
      // /sub/<subId> without a login (lib/panel-sub-id.ts).
      const panelSubId = newPanelSubId();

      // The panels get the end of the slots this device lives on; the account
      // keeps the furthest date of all it has paid for.
      const expiryTime = await calcExpiryForUser(userId, pool);
      account.paidUntil = await calcExpiryForUser(userId);
      await redis.set(`account:${userId}`, JSON.stringify(account));

      // Пишем клиента на все статик-панели (DE/UK). Успех = принял хотя бы один сервер.
      const sync = await addClientToStaticPanels({
        uuid,
        email,
        subId: panelSubId,
        expiryTimeMs: expiryTime,
      });
      if (sync.length === 0 || !sync.some((r) => r.ok)) {
        console.error("[vpn/create] all panel writes failed", sync);
        return NextResponse.json(
          { error: "VPN servers are temporarily unavailable, try again in a minute" },
          { status: 503 }
        );
      }

      const vlessUrl = await buildPrimaryVlessUrl(uuid);

      const subToken = await createProfileSubToken(userId, uuid);
      await addProfile(userId, {
        uuid,
        clientEmail: email,
        vlessUrl,
        createdAt: Date.now(),
        deviceType,
        subToken,
        panelSubId,
      });
      // The record exists: it now decides whether the nodes list this UUID,
      // and a deletion later leaves the nodes by the clock (the UUID moves to
      // `spent`, see lib/uuid-pool-body.ts). Never throws.
      if (instant) await releaseTakenMark(uuid);

      if (profiles.length > 0) {
        await syncAllExpiry(userId);
      }

      return NextResponse.json({
        success: true,
        vlessUrl,
        profileCount: profiles.length + 1,
        subToken,
        subUrl: getSubUrl(subToken, userId),
        instant,
      });
    } finally {
      await unlock();
    }
  } catch (error) {
    // Upstash errors carry the failed command, values included (the
    // `sub_prof:<token>` record names the device UUID): cut it.
    console.error("[vpn/create]", safeErrorText(error, { stack: true }));
    return NextResponse.json({ error: "Profile creation failed" }, { status: 500 });
  }
}
