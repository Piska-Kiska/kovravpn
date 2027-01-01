// tests/router-sale-off.test.mjs — run: npm test
//
// Only the sale of the router plan stopped: NEXT_PUBLIC_ROUTER_SALE=off while
// routers stay switched on. Nobody can order or renew the plan and no page
// offers it, but whoever has paid adds the router, gets a code for it and is
// served as before. Taking everything off is router-plan-off.test.mjs.
//
// Ids and tokens are made up.

import { test, describe, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

process.env.NEXT_PUBLIC_ROUTER_INSTALL_URL = "https://kovra.test/router";
process.env.NEXT_PUBLIC_ROUTER_SALE = " Off ";
process.env.TELEGRAM_BOT_TOKEN = ["333333333", "KOVRA-sale-off-test"].join(":");
process.env.CRON_SECRET = "kovra-test-cron";
delete process.env.KOVRA_BOT_V2_ALL;
process.env.PLATEGA_MERCHANT_ID = ["test", "merchant"].join("-");
process.env.PLATEGA_SECRET = ["test", "platega", "secret"].join("-");

import { setRedisModule } from "./support/load-ts.mjs";
setRedisModule(new URL("./support/memory-redis.mjs", import.meta.url));
const mem = await import("./support/memory-redis.mjs");

const { features, onUnlessOff } = await import("../src/lib/features.ts");
const offer = await import("../src/lib/plan-offer.ts");
const accounts = await import("../src/lib/accounts.ts");
const subsLib = await import("../src/lib/subscriptions.ts");
const plans = await import("../src/lib/dashboard/plans.ts");
const wallet = await import("../src/lib/wallet-purchase.ts");
const homeCopy = await import("../src/lib/home-copy.ts");
const { resolvePurchase } = await import("../src/lib/lava-purchase.ts");
const { createSession } = await import("../src/lib/session.ts");
const { ROUTER } = await import("../src/i18n/router.ts");
const { DASH_DICT } = await import("../src/lib/dash-i18n.ts");
const { NextRequest } = await import("next/server");
const { POST: accountPost } = await import("../src/app/api/account/route.ts");
const { POST: subscribe } = await import("../src/app/api/subscribe/route.ts");
const { POST: platega } = await import("../src/app/api/platega/create/route.ts");
const { GET: cron } = await import("../src/app/api/cron/expiry-check/route.ts");
const { V2_DICTS } = await import("../src/lib/bot-v2/i18n.ts");
const { deviceScreen } = await import("../src/lib/bot-v2/screens.ts");
const { resetBotV2Cache, BOT_V2_SET } = await import("../src/lib/bot-v2/gate.ts");

const USER = "tg_100000002";
const LANGS = ["en", "ru", "es", "de", "fr"];
const ROUTER_UA = "Kovra-Desktop/0.1.1 (OpenWrt aarch64)";
const read = (path) => readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");

async function post(route, path, body) {
  const sid = await createSession(USER, true);
  return route(new NextRequest(`https://kovra.test${path}`, { method: "POST", headers: { cookie: `sid=${sid}`, "content-type": "application/json" }, body: JSON.stringify(body) }));
}

beforeEach(() => {
  mem.reset();
  mem.store.set(`account:${USER}`, JSON.stringify({ plan: "active", maxProfiles: 100, extraProfiles: 0, paidUntil: 0, createdAt: 1 }));
});

describe("the word in the variable", () => {
  test("on without it, off at any other word", () => {
    for (const raw of [undefined, "", "  ", "on", " ON ", "true"]) assert.equal(onUnlessOff(raw), true, String(raw));
    for (const raw of ["off", "OFF", "false", "0", "no", "of", "stop"]) assert.equal(onUnlessOff(raw), false, raw);
  });

  test("it stops the sale and nothing else", () => {
    assert.equal(features.routerOnSale, false);
    assert.equal(features.routerInstallUrl, "https://kovra.test/router");
  });
});

describe("nobody can order the plan", () => {
  test("no rail makes an order for it, a renewal included", async () => {
    mem.store.set(`subs:${USER}`, JSON.stringify([{ id: "r", kind: "router", slots: 1, createdAt: 1, expiresAt: Date.now() + 86_400_000 }]));
    const before = mem.store.get(`subs:${USER}`);
    for (const term of [1, 6, 12]) {
      assert.equal(offer.resolveOfferedPlan("router", term), null);
      assert.equal(resolvePurchase(USER, { kind: "router", term }), null);
      assert.equal((await post(subscribe, "/api/subscribe", { kind: "router", term })).status, 400);
      assert.equal((await post(platega, "/api/platega/create", { kind: "router", term, method: "crypto" })).status, 400);
    }
    mem.store.set(`balance_usd:${USER}`, "9900");
    const r = await wallet.purchaseFromWallet({ userId: USER, product: { kind: "router", term: 1 }, requestId: "req-router-0002", source: "web" }, { syncExpiry: async () => {} });
    assert.deepEqual([r.status, r.reason], ["error", "invalid_request"]);
    assert.equal(mem.store.get(`balance_usd:${USER}`), "9900");
    assert.equal(mem.store.get(`subs:${USER}`), before);
  });

  test("the other plans are sold as before", () => {
    for (const kind of ["plan1", "plan3"]) {
      for (const term of [1, 6, 12]) assert.deepEqual(offer.resolveOfferedPlan(kind, term), subsLib.resolvePlan(kind, term));
    }
  });

  test("the cabinet gets no price and still sees the plan that runs", async () => {
    mem.store.set(`subs:${USER}`, JSON.stringify([{ id: "r", kind: "router", slots: 1, createdAt: 1, expiresAt: Date.now() + 20 * 86_400_000 }]));
    const a = await (await post(accountPost, "/api/account", {})).json();
    assert.equal(a.pricing.router, undefined);
    assert.equal(a.account.router.slots, 1);
    assert.equal(a.account.router.hasActive, true);
  });
});

describe("a router that is paid for goes on", () => {
  test("it can be added", () => {
    assert.equal(accounts.newDeviceType("router", features.routerInstallUrl !== null), "router");
    assert.match(read("app/api/vpn/create/route.ts"), /newDeviceType\(body\.deviceType, features\.routerInstallUrl !== null\)/);
  });

  test("the router package still needs a router's code, a phone does not", () => {
    assert.equal(offer.needsRouterSlot(ROUTER_UA), true);
    assert.equal(offer.needsRouterSlot("Kovra-Desktop/0.3.46 (Mac; arm64)"), false);
  });

  test("the picker shows a router only to whom it leads somewhere", () => {
    const none = { used: 0, slots: 0, free: 0 };
    assert.equal(plans.routerPickable(true, false, none), false, "it would lead to plans for phones");
    assert.equal(plans.routerPickable(true, false, { used: 0, slots: 1, free: 1 }), true);
    assert.equal(plans.routerPickable(true, false, { used: 1, slots: 1, free: 0 }), true);
    assert.equal(plans.routerPickable(true, true, none), true);
    assert.equal(plans.routerPickable(false, true, { used: 0, slots: 1, free: 1 }), false);
  });
});

describe("what people are told", () => {
  test("whoever had a router plan learns it is not sold, the others see nothing", () => {
    const running = { router: { slots: 1, hasActive: true, maxExpiry: Date.now() + 1000, nextExpiry: 0, daysRemaining: 0 } };
    const phone = [{ uuid: "p", deviceType: "iphone" }];
    const router = [{ uuid: "r", deviceType: "router" }];
    assert.equal(plans.routerSaleStopped(running, [], false), true);
    assert.equal(plans.routerSaleStopped(running, router, true), false);
    assert.equal(plans.routerSaleStopped({}, phone, false), false);
    assert.equal(plans.routerSaleStopped(null, [], false), false);
    assert.match(read("components/dashboard/PlanView.tsx"), /routerSaleStopped\(account, p\.profiles, pricing\.router !== undefined\) \? <Notice tone="info">\{t\.router_sale_off\}/);
  });

  test("so does whoever's router plan has ended: the server names no date of it", async () => {
    mem.store.set(`subs:${USER}`, JSON.stringify([{ id: "r", kind: "router", slots: 1, createdAt: 1, expiresAt: Date.now() - 86_400_000 }]));
    mem.store.set(`profiles:${USER}`, JSON.stringify([{ uuid: "0a1b2c3d-0000-4000-8000-000000000001", clientEmail: "k_r", vlessUrl: "", createdAt: 1, deviceType: "router", subToken: "tokR" }]));
    const a = await (await post(accountPost, "/api/account", {})).json();
    assert.equal(a.account.router.maxExpiry, 0);
    assert.equal(a.profiles.length, 1);
    assert.equal(plans.routerSaleStopped(a.account, a.profiles, a.pricing.router !== undefined), true);
  });

  test("the cabinet has no button that would lead a router to plans for phones", () => {
    assert.match(read("components/dashboard/DashboardView.tsx"), /const heroNoRenew = heroRouter && !routerOffered;/);
    assert.match(read("components/dashboard/DashboardView.tsx"), /withAction=\{!heroNoRenew\}/);
    assert.match(read("components/dashboard/StatusHero.tsx"), /\{withAction \? \(\s*<div className="kc-hero-cta">/);
    assert.match(read("components/dashboard/DeviceCard.tsx"), /\) : \(\s*<p className="kc-small kc-dev-note">\{t\.router_no_renew\}<\/p>/);
  });

  test("the router page says it in place of the prices", () => {
    assert.match(read("components/RouterView.tsx"), /\{onSale \? price : d\.saleOff\}/);
    for (const lang of LANGS) {
      const bot = V2_DICTS[lang];
      for (const text of [ROUTER[lang].saleOff, ROUTER[lang].addOffB, DASH_DICT[lang].router_sale_off, DASH_DICT[lang].router_no_renew, bot["dev.routerPausedOff"], bot["nt.expiringRouterOff"], bot["nt.expiredRouterOff"]]) {
        assert.ok(text.length > 20, lang);
        assert.doesNotMatch(text, /—|–|VPN/, lang);
      }
    }
  });

  test("the answers about devices do not name a plan nobody can buy", () => {
    for (const lang of LANGS) {
      const answers = homeCopy.homeFaq(lang).map((f) => f.a);
      assert.ok(answers.includes(homeCopy.homeCopyFor(lang).faq_devices_a), lang);
    }
  });

  test("no page offers it by the switch of routers alone", () => {
    for (const path of ["app/HomeView.tsx", "app/sitemap.ts", "components/AppsView.tsx", "components/RouterView.tsx", "lib/home-copy.ts"]) {
      assert.match(read(path), /features\.routerOnSale/, path);
      assert.doesNotMatch(read(path), /features\.routerInstallUrl/, path);
    }
  });
});

describe("the bot does not ask to renew what is not sold", () => {
  const CHAT = 100000002;
  const ASKS = /\brenew (it|the)|продлите|renuév|renueva|verlängere|renouvelez/i;
  const realFetch = globalThis.fetch;
  let sent = [];
  beforeEach(() => {
    sent = [];
    resetBotV2Cache();
    mem.store.set(`user:${USER}`, JSON.stringify({ authMethod: "telegram", telegramId: CHAT, createdAt: 1 }));
    globalThis.fetch = async (url, init) => {
      assert.match(String(url), /^https:\/\/api\.telegram\.org\//);
      sent.push(JSON.parse(String(init?.body ?? "{}")));
      return Response.json({ ok: true, result: { message_id: 1 } });
    };
  });
  afterEach(() => {
    globalThis.fetch = realFetch;
  });
  const remind = async (days) => {
    mem.store.set(`subs:${USER}`, JSON.stringify([{ id: "r", kind: "router", slots: 1, createdAt: 1, expiresAt: Date.now() + days * 86_400_000 }]));
    const res = await cron(new NextRequest("https://kovra.test/api/cron/expiry-check", { headers: { authorization: "Bearer kovra-test-cron" } }));
    assert.equal(res.status, 200);
    assert.equal(sent.length, 1);
    return sent[0].text;
  };

  test("the reminders of the old interface", async () => {
    for (const days of [0.5, -1]) {
      const text = await remind(days);
      assert.match(text, /not on sale right now/);
      assert.doesNotMatch(text, ASKS);
      sent = [];
    }
  });

  test("the reminders of the new one", async () => {
    await mem.redis.sadd(BOT_V2_SET, String(CHAT));
    resetBotV2Cache();
    const first = (key) => V2_DICTS.en[key].split("\n")[1];
    assert.ok((await remind(0.5)).includes(first("nt.expiringRouterOff")));
    sent = [];
    assert.ok((await remind(-1)).includes(first("nt.expiredRouterOff")));
  });

  test("the screen of a paused router, in every language", () => {
    const view = { lang: "en", activeUntil: 0, activeSlots: 0, routerUntil: 0, balanceCents: 0, devices: [] };
    for (const lang of LANGS) {
      const screen = deviceScreen(view, { uuid: "0a1b2c3d-0000-4000-8000-000000000001", kind: "router", label: "Router" }, lang);
      assert.ok(screen.text.includes(V2_DICTS[lang]["dev.routerPausedOff"]), lang);
      for (const key of ["dev.routerPausedOff", "nt.expiringRouterOff", "nt.expiredRouterOff"]) assert.doesNotMatch(V2_DICTS[lang][key], ASKS, `${lang} ${key}`);
    }
  });
});
