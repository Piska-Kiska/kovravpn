// tests/router-plan-off.test.mjs — run: npm test
//
// Routers switched off altogether: NEXT_PUBLIC_ROUTER_INSTALL_URL gives no address,
// as "off" in Vercel does (next.config.ts). Only the sale stopped is
// router-sale-off.test.mjs. Nothing may be sold that cannot be installed,
// nothing on the public pages or in the cabinet may mention it, and nobody
// who uses Kovra today may notice. An order that was paid is granted all the
// same: taking a plan off sale must never cost a person their payment.
//
// Ids and tokens are made up.

import { test, describe, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const SHOP_ID = "90001";
const SECRET2 = ["fk", "test", "secret2"].join("-");
delete process.env.NEXT_PUBLIC_ROUTER_INSTALL_URL;
process.env.FREEKASSA_SHOP_ID = SHOP_ID;
process.env.FREEKASSA_SECRET2 = SECRET2;
process.env.TELEGRAM_BOT_TOKEN = "";
// Made-up credentials, so that a route refuses the plan and not the setting.
process.env.PLATEGA_MERCHANT_ID = ["test", "merchant"].join("-");
process.env.PLATEGA_SECRET = ["test", "platega", "secret"].join("-");
delete process.env.FREEKASSA_DISABLE_IP_CHECK;
delete process.env.KOVRA_STATIC_PANELS;

import { setRedisModule } from "./support/load-ts.mjs";
setRedisModule(new URL("./support/memory-redis.mjs", import.meta.url));
const mem = await import("./support/memory-redis.mjs");

const offer = await import("../src/lib/plan-offer.ts");
const subsLib = await import("../src/lib/subscriptions.ts");
const wallet = await import("../src/lib/wallet-purchase.ts");
const { resolvePurchase } = await import("../src/lib/lava-purchase.ts");
const { createSession } = await import("../src/lib/session.ts");
const { NextRequest } = await import("next/server");
const { POST: accountPost } = await import("../src/app/api/account/route.ts");
const { POST: subscribe } = await import("../src/app/api/subscribe/route.ts");
const { POST: platega } = await import("../src/app/api/platega/create/route.ts");
const { POST: fkNotify } = await import("../src/app/api/freekassa/notify/route.ts");
const { FK_IPS } = await import("../src/lib/freekassa.ts");

const USER = "tg_100000001";
const DAY = 86_400_000;
const read = (path) => readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");
const subs = () => JSON.parse(mem.store.get(`subs:${USER}`) ?? "[]");

async function post(route, path, body) {
  const sid = await createSession(USER, true);
  return route(new NextRequest(`https://kovra.test${path}`, { method: "POST", headers: { cookie: `sid=${sid}`, "content-type": "application/json" }, body: JSON.stringify(body) }));
}

beforeEach(() => {
  mem.reset();
  mem.store.set(`account:${USER}`, JSON.stringify({ plan: "active", maxProfiles: 100, extraProfiles: 0, paidUntil: 0, createdAt: 1 }));
});

describe("before the release", () => {
  test("the plan is known and not for sale; the others are", () => {
    assert.equal(offer.routerPlansOffered(), false);
    assert.equal(offer.resolveOfferedPlan("router", 1), null);
    assert.equal(subsLib.resolvePlan("router", 1).price, 15);
    for (const kind of ["plan1", "plan3"]) {
      for (const term of [1, 6, 12]) assert.deepEqual(offer.resolveOfferedPlan(kind, term), subsLib.resolvePlan(kind, term));
    }
  });

  test("no rail makes an order for it", async () => {
    assert.equal(resolvePurchase(USER, { kind: "router", term: 1 }), null);
    assert.equal((await post(subscribe, "/api/subscribe", { kind: "router", term: 1 })).status, 400);
    assert.equal((await post(platega, "/api/platega/create", { kind: "router", term: 1, method: "crypto" })).status, 400);
    mem.store.set(`balance_usd:${USER}`, "9900");
    const r = await wallet.purchaseFromWallet({ userId: USER, product: { kind: "router", term: 12 }, requestId: "req-router-0001", source: "web" }, { syncExpiry: async () => {} });
    assert.deepEqual([r.status, r.reason], ["error", "invalid_request"]);
    assert.equal(mem.store.get(`balance_usd:${USER}`), "9900");
    assert.deepEqual(subs(), []);
  });

  test("every route that makes an order asks what is on sale", () => {
    for (const path of ["app/api/subscribe/route.ts", "app/api/cashera/create/route.ts", "app/api/platega/create/route.ts", "lib/lava-purchase.ts"]) {
      assert.match(read(path), /resolveOfferedPlan\(String\(body\.kind\), Number\(body\.term\)\)/, path);
    }
  });

  test("the cabinet is not told of it", async () => {
    mem.store.set(`subs:${USER}`, JSON.stringify([{ id: "p", kind: "plan3", slots: 3, createdAt: 1, expiresAt: Date.now() + 20 * DAY }]));
    const a = await (await post(accountPost, "/api/account", {})).json();
    assert.deepEqual(Object.keys(a.pricing).filter((k) => /router/i.test(k)), []);
    assert.equal(a.account.activeSlots, 3);
  });

  test("the home page shows its prices by the same switch", () => {
    assert.match(read("app/HomeView.tsx"), /features\.routerOnSale\s*\? \[\{ kind: "router"/);
  });

  test("our router package is asked for nothing new", () => {
    assert.equal(offer.needsRouterSlot("Kovra-Desktop/0.3.46 (OpenWrt aarch64)"), false);
  });

  test("a paid order is granted whatever is on sale", async () => {
    const orderId = `sub_router_1_${USER}_1790000000000`;
    const res = await fkNotify(
      new Request("https://kovra.test/api/freekassa/notify", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded", "cf-connecting-ip": [...FK_IPS][0] },
        body: new URLSearchParams({ MERCHANT_ID: SHOP_ID, AMOUNT: "15.00", MERCHANT_ORDER_ID: orderId, intid: "1", CUR_ID: "32", SIGN: createHash("md5").update(`${SHOP_ID}:15.00:${SECRET2}:${orderId}`).digest("hex") }),
      }),
    );
    assert.equal(res.status, 200);
    assert.deepEqual(subs().map((s) => [s.kind, s.slots]), [["router", 1]]);
  });

  test("no webhook asks what is on sale", () => {
    for (const path of ["app/api/cashera/webhook/route.ts", "app/api/freekassa/notify/route.ts", "app/api/payment/crypto-webhook/route.ts", "app/api/platega/webhook/route.ts", "lib/lava-webhook-handler.ts"]) {
      assert.doesNotMatch(read(path), /plan-offer|resolveOfferedPlan|planOffered/, path);
    }
  });
});

describe("the cabinet and the public answers, switched off", () => {
  test("a router slot nobody can use is not offered, and the chooser keeps its default", async () => {
    const plans = await import("../src/lib/dashboard/plans.ts");
    const full = { used: 3, slots: 3, free: 0 };
    assert.deepEqual(plans.addRoom(full, { used: 0, slots: 1, free: 1 }, false), { free: 0, routerOnly: false });
    assert.equal(plans.noSlotFillsCell(3, false, true), true);
    assert.equal(plans.noSlotFillsCell(2, false, false), false);
    assert.equal(plans.startsOnRouter({ subs: [], router: { maxExpiry: Date.now() + 1000 } }, [], false), false);
  });

  test("the answers about devices are as they were", async () => {
    const homeCopy = await import("../src/lib/home-copy.ts");
    const { VLESS_FAQ } = await import("../src/lib/landing-copy.ts");
    for (const lang of ["en", "ru", "es", "de", "fr"]) {
      const answers = homeCopy.homeFaq(lang).map((f) => f.a);
      assert.ok(answers.includes(homeCopy.homeCopyFor(lang).faq_devices_a), lang);
    }
    assert.match(VLESS_FAQ.find((f) => /two devices/.test(f.q)).a, /per 30 days\.$/);
  });
});
