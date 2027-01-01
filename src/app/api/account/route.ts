// src/app/api/account/route.ts
import { NextRequest, NextResponse } from "next/server";
import {
  getAccount,
  getProfiles,
  getOrCreateSubToken,
  getSubUrl,
  ensureProfileSubToken,
} from "@/lib/accounts";
import {
  getSubscriptions,
  summarize,
  PLAN_PRICES,
  PLAN_SLOTS,
  DEVICE_ADDON_PRICE,
  DEVICE_ADDON_DAYS,
} from "@/lib/subscriptions";
import { lavaOffered } from "@/lib/lava";
import { defaultPaymentEmail } from "@/lib/payment-email-store";
import { isHappEncryptedEnabled } from "@/lib/feature-flags";
import { authenticateRequest } from "@/lib/auth";
import { getBalanceCents } from "@/lib/bot-wallet";
import { walletTopupConfig } from "@/lib/wallet-topup";
import { deviceAccess, poolOfDevice } from "@/lib/device-capacity";
import { routerPlansOffered } from "@/lib/plan-offer";
import { withoutPanelSubId } from "@/lib/panel-sub-id";

export async function POST(req: NextRequest) {
  try {
    const auth = await authenticateRequest(req);
    if (!auth.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = auth.userId;
    // The prepaid USD wallet shared with the bot (unified balance), in exact
    // integer cents. Present even without an account: a bot top-up can
    // precede it, and that money must stay visible.
    const wallet = {
      balanceUsdCents: Math.max(0, await getBalanceCents(userId)),
      topup: walletTopupConfig(),
    };
    // What the lava.top e-mail field starts with (the saved payment address, else
    // the account's own). Only when the line is offered: no Redis read otherwise.
    const payEmail = lavaOffered ? await defaultPaymentEmail(userId) : null;
    const account = await getAccount(userId);
    if (!account) return NextResponse.json({ account: null, profiles: [], wallet, payEmail });

    const rawProfiles = await getProfiles(userId);

    // Ensure every profile has a per-profile subToken (lazy-create for legacy).
    const profiles = await Promise.all(
      rawProfiles.map(async (p) => {
        if (p.subToken) return p;
        const token = await ensureProfileSubToken(userId, p.uuid);
        return { ...p, subToken: token };
      }),
    );

    const subs = await getSubscriptions(userId);
    const s = summarize(subs);
    // Which devices hold a slot (newest first); the rest are paused (KM-03).
    const access = deviceAccess(profiles, subs, Date.now());
    // panelSubId is a credential for the panels' subscription port
    // (lib/panel-sub-id.ts): it stays on the server.
    const profilesWithAccess = profiles.map((p, i) => ({
      ...withoutPanelSubId(p),
      access: access[i].state,
      accessUntil: access[i].until,
    }));

    // Legacy user-level sub URL (kept for backward compat; dashboard uses
    // per-profile URLs).
    const subToken = await getOrCreateSubToken(userId);
    const subUrl = getSubUrl(subToken, userId);
    const happEncrypted = isHappEncryptedEnabled(userId);

    return NextResponse.json({
      account: {
        plan: account.plan,
        paidUntil: account.paidUntil,
        createdAt: account.createdAt,
        // subscription summary: the ordinary devices' slots and dates; a
        // router's own are in `router` (lib/device-capacity.ts)
        activeSlots: s.activeSlots,
        hasActive: s.hasActive,
        maxExpiry: s.maxExpiry,
        nextExpiry: s.nextExpiry,
        daysRemaining: s.daysRemaining,
        devices: profiles.filter((p) => poolOfDevice(p.deviceType) === "device").length,
        router: {
          slots: s.router.activeSlots,
          hasActive: s.router.hasActive,
          maxExpiry: s.router.maxExpiry,
          nextExpiry: s.router.nextExpiry,
          daysRemaining: s.router.daysRemaining,
        },
        // active subscription breakdown (for "what's active" list)
        subs: s.subs.map((x) => ({
          id: x.id,
          kind: x.kind,
          slots: x.slots,
          createdAt: x.createdAt,
          expiresAt: x.expiresAt,
        })),
        features: { happEncrypted },
      },
      // pricing catalog so the dashboard renders plans/term selector without
      // hardcoding (server is source of truth)
      pricing: {
        plan1: PLAN_PRICES.plan1,
        plan3: PLAN_PRICES.plan3,
        // Only while it is on sale: the cabinet offers what the prices name.
        ...(routerPlansOffered() ? { router: PLAN_PRICES.router } : {}),
        plan1Slots: PLAN_SLOTS.plan1,
        plan3Slots: PLAN_SLOTS.plan3,
        deviceAddonPrice: DEVICE_ADDON_PRICE,
        deviceAddonDays: DEVICE_ADDON_DAYS,
        // Настроена ли линия lava.top. Кнопки способов рисует клиент, и без
        // этого признака он показывал бы их и на проекте без ключей — каждое
        // нажатие возвращало бы 503. Отдаём только «да/нет», без значений.
        lavaEnabled: lavaOffered,
      },
      profiles: profilesWithAccess,
      subUrl,
      wallet,
      payEmail,
    });
  } catch (error) {
    console.error("[account]", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
