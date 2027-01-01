// tests/router-sale-off.test.mjs — run: npm test
//
// Only the sale of the router plan stopped: NEXT_PUBLIC_ROUTER_SALE=off while
// routers stay switched on. Nobody can order or renew the plan and no page
// offers it, but whoever has paid adds the router, gets a code for it and is
// served as before. Taking everything off is router-plan-off.test.mjs.
//
// Ids and tokens are made up.

import { test, describe, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

process.env.NEXT_PUBLIC_ROUTER_INSTALL_URL = "https://kovra.test/router";
process.env.NEXT_PUBLIC_ROUTER_SALE = " Off ";
process.env.TELEGRAM_BOT_TOKEN = "";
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
    const withRouter = { router: { slots: 0, hasActive: false, maxExpiry: 1, nextExpiry: 0, daysRemaining: 0 } };
    assert.equal(plans.routerSaleStopped(withRouter, false), true);
    assert.equal(plans.routerSaleStopped(withRouter, true), false);
    assert.equal(plans.routerSaleStopped({}, false), false);
    assert.equal(plans.routerSaleStopped(null, false), false);
    assert.match(read("components/dashboard/PlanView.tsx"), /routerSaleStopped\(account, pricing\.router !== undefined\) \? <Notice tone="info">\{t\.router_sale_off\}/);
  });

  test("the router page says it in place of the prices", () => {
    assert.match(read("components/RouterView.tsx"), /\{onSale \? price : d\.saleOff\}/);
    for (const lang of LANGS) {
      for (const text of [ROUTER[lang].saleOff, DASH_DICT[lang].router_sale_off]) {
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
