// tests/router-plan.test.mjs — run: npm test
//
// The router plan (kind "router"): a plan of its own, three times the price
// of the one-device plan, with the switch ON (NEXT_PUBLIC_ROUTER_INSTALL_URL
// set before the modules load). The switch off is tests/router-plan-off.test.mjs.
//
// Pinned here:
//   * every term costs exactly three times plan1, to the cent, on every rail;
//   * router slots and ordinary slots never stand in for each other, in any
//     of the places that decide access: the slots, the panel expiry, the
//     subscription link, the panel-less nodes' list;
//   * an account without a router reads exactly as before the plan existed;
//   * an order id of a router plan survives the round trip, and a paid one is
//     granted once, extends on renewal and is receipted with its own dates;
//   * the wallet sells it beside any running plan; a replay keeps its answer
//     after the plan is taken off sale;
//   * reminders keep a clock per pool;
//   * our router package gets 403 router_slot_required on a phone's link or
//     code, takes nothing from the phone, and works on its own.
//
// Ids, tokens, keys and addresses are made up.

import { test, describe, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";

const SHOP_ID = "90001";
const SECRET2 = ["fk", "test", "secret2"].join("-");
const CRON = ["cron", "test", "secret"].join("-");
process.env.NEXT_PUBLIC_ROUTER_INSTALL_URL = "https://kovra.test/router";
process.env.FREEKASSA_SHOP_ID = SHOP_ID;
process.env.FREEKASSA_SECRET2 = SECRET2;
process.env.CRON_SECRET = CRON;
process.env.TELEGRAM_BOT_TOKEN = ["333333333", "KOVRA-router-test"].join(":");
process.env.INTERNAL_API_KEY = "dummy";
delete process.env.FREEKASSA_DISABLE_IP_CHECK;
delete process.env.KOVRA_STATIC_PANELS;
delete process.env.SUBSCRIPTION_FORMAT_DEFAULT;

import { setRedisModule } from "./support/load-ts.mjs";
setRedisModule(new URL("./support/memory-redis.mjs", import.meta.url));
const mem = await import("./support/memory-redis.mjs");
const { runPairCodeRedeem } = await import("./support/pair-code-redeem-model.mjs");

const pp = await import("../src/lib/plan-prices.ts");
const subsLib = await import("../src/lib/subscriptions.ts");
const offer = await import("../src/lib/plan-offer.ts");
const cap = await import("../src/lib/device-capacity.ts");
const { usdToCents } = await import("../src/lib/bot-wallet.ts");
const wallet = await import("../src/lib/wallet-purchase.ts");
const { resolvePurchase, priceUsdForOrderId, purchasePayable } = await import("../src/lib/lava-purchase.ts");
const { purchaseReceipt, orderSummary } = await import("../src/lib/purchase-receipt.ts");
const { syncAllExpiry, calcExpiryForUser, canCreateProfileAsync } = await import("../src/lib/balance.ts");
const { accessPairs } = await import("../src/lib/node-uuids-body.ts");
const { planSubsMove } = await import("../src/lib/tg-link-merge.ts");
const { isRouterAppUa, isOwnAppUa, isStoreAppUa } = await import("../src/lib/own-app.ts");
const plans = await import("../src/lib/dashboard/plans.ts");
const endpoint = await import("../src/lib/watafast-endpoint.ts");
const { PAIR_CODE_REDEEM_SCRIPT } = await import("../src/lib/pair-code.ts");
const { issuePairCodeForDevice } = await import("../src/lib/pair-code-server.ts");
const { createSession } = await import("../src/lib/session.ts");
const { NextRequest } = await import("next/server");
const { GET: subFeed } = await import("../src/app/api/sub/[token]/route.ts");
const { GET: vlessFeed } = await import("../src/app/api/sub/[token]/vless/route.ts");
const { POST: accountPost } = await import("../src/app/api/account/route.ts");
const { POST: fkNotify } = await import("../src/app/api/freekassa/notify/route.ts");
const { POST: redeemCode } = await import("../src/app/api/pair/code/route.ts");
const { GET: cron } = await import("../src/app/api/cron/expiry-check/route.ts");
const { FK_IPS } = await import("../src/lib/freekassa.ts");

const DAY = 86_400_000;
const USER = "tg_100000001";
const ROUTER_UA = "Kovra-Desktop/0.3.46 (OpenWrt aarch64)";
const PHONE_UA = "Kovra/1.11.0 (ios; appstore)";
const TERMS = [1, 6, 12];

const PHONE = "0a1b2c3d-0000-4000-8000-000000000001";
const MAC = "0a1b2c3d-0000-4000-8000-000000000002";
const ROUTER = "0a1b2c3d-0000-4000-8000-000000000003";
const OLD_ROUTER = "0a1b2c3d-0000-4000-8000-000000000004";
const PHONE_TOKEN = "phonetokenaaaaaaaaaaaaaaaaaaaaaa";
const ROUTER_TOKEN = "routertokenaaaaaaaaaaaaaaaaaaaaa";
const LEGACY_TOKEN = "legacytokenaaaaaaaaaaaaaaaaaaaaa";

const device = (uuid, deviceType, createdAt, subToken) => ({ uuid, clientEmail: `vpn_${uuid.slice(-2)}`, vlessUrl: "", createdAt, deviceType, subToken });
const sub = (kind, slots, days, now = Date.now()) => ({ id: `${kind}-${days}`, kind, slots, createdAt: now - 40 * DAY, expiresAt: now + days * DAY });
const plan1 = (days, now) => sub("plan1", 1, days, now);
const plan3 = (days, now) => sub("plan3", 3, days, now);
const router = (days, now) => sub("router", 1, days, now);

const setSubs = (...list) => mem.store.set(`subs:${USER}`, JSON.stringify(list));
const subs = () => JSON.parse(mem.store.get(`subs:${USER}`) ?? "[]");

const REGISTRY = [
  { key: "t1", label: "Test", flag: "", enabled: true, priority: 0, source: "static", address: "203.0.113.10", port: 443, serverName: "example.com", publicKey: "test-public-key", shortId: "ab", spiderX: "/", fingerprint: "firefox", encryption: "none", flow: "xtls-rprx-vision" },
];

function seed(...list) {
  mem.store.set("inbounds:registry", JSON.stringify(REGISTRY));
  mem.store.set(`account:${USER}`, JSON.stringify({ plan: "active", maxProfiles: 100, extraProfiles: 0, paidUntil: 0, createdAt: 1 }));
  mem.store.set(`profiles:${USER}`, JSON.stringify([device(PHONE, "iphone", 1, PHONE_TOKEN), device(ROUTER, "router", 2, ROUTER_TOKEN)]));
  mem.store.set(`sub_prof:${PHONE_TOKEN}`, JSON.stringify({ userId: USER, uuid: PHONE }));
  mem.store.set(`sub_prof:${ROUTER_TOKEN}`, JSON.stringify({ userId: USER, uuid: ROUTER }));
  mem.store.set(`sub_token:${LEGACY_TOKEN}`, USER);
  setSubs(...list);
}

/** What the bot would send to Telegram; nothing leaves the process. */
let sent;
const realFetch = globalThis.fetch;
beforeEach(() => {
  mem.reset();
  sent = [];
  globalThis.fetch = async (url, init = {}) => {
    if (!String(url).startsWith("https://api.telegram.org/")) throw new Error(`unexpected fetch in test: ${url}`);
    sent.push(JSON.parse(String(init.body ?? "{}")));
    return Response.json({ ok: true, result: { message_id: sent.length } });
  };
});
afterEach(() => {
  globalThis.fetch = realFetch;
});

describe("the price", () => {
  test("$15, $67.50 and $99: three times the one-device plan, to the cent", () => {
    assert.equal(pp.ROUTER_PRICE_FACTOR, 3);
    assert.deepEqual(TERMS.map((t) => pp.PLAN_PRICES.router[t].total), [15, 67.5, 99]);
    for (const term of TERMS) {
      const r = pp.PLAN_PRICES.router[term];
      assert.equal(usdToCents(r.total), 3 * usdToCents(pp.PLAN_PRICES.plan1[term].total), `${term}`);
      assert.equal(Math.round((r.total / term) * 100) / 100, r.perMonth, `${term} per month`);
      assert.equal(pp.discountPercent("router", term), pp.discountPercent("plan1", term), "the same discount for the term");
    }
  });

  test("the table prints it as the pricing block shows it", () => {
    assert.deepEqual(pp.planRows("router").map((r) => [r.term, r.perMonth, r.total]), [
      [1, "$15.00", "$15.00"],
      [6, "$11.25", "$67.50"],
      [12, "$8.25", "$99.00"],
    ]);
  });

  test("'from $…' on the site is still the one-device plan's", () => {
    assert.equal(pp.lowestPerMonth(), 2.75);
  });

  test("one router for the term, and every rail charges the same figure", () => {
    for (const term of TERMS) {
      const plan = subsLib.resolvePlan("router", term);
      assert.deepEqual([plan.kind, plan.slots, plan.days], ["router", 1, term * 30]);
      assert.deepEqual(offer.resolveOfferedPlan("router", term), plan);
      assert.equal(wallet.productPriceCents({ kind: "router", term }), usdToCents(plan.price));
      const lava = resolvePurchase(USER, { kind: "router", term });
      assert.deepEqual([lava.priceUsd, lava.slots, lava.days, lava.label], [plan.price, 1, term * 30, `Router · ${term} mo`]);
      assert.equal(priceUsdForOrderId(subsLib.parseSubOrderId(lava.orderId)), plan.price);
      for (const currency of ["USD", "EUR"]) assert.ok(purchasePayable(plan.price, currency), `${term} ${currency}`);
    }
    assert.equal(offer.resolveOfferedPlan("router", 3), null);
    assert.equal(offer.resolveOfferedPlan("Router", 1), null);
  });
});

describe("the order id", () => {
  test("round trip, ids with underscores included", () => {
    for (const userId of [USER, "em_some_one@example.test"]) {
      for (const term of TERMS) {
        const parsed = subsLib.parseSubOrderId(subsLib.buildPlanOrderId(userId, "router", term));
        assert.deepEqual([parsed.type, parsed.kind, parsed.term, parsed.userId], ["plan", "router", term, userId]);
      }
    }
  });

  test("anything that only looks like one is refused", () => {
    for (const id of ["sub_router_3_tg_1_1", "sub_routers_1_tg_1_1", "sub_router_tg_1", "sub_referral_1_tg_1_1", "sub_device_1_tg_1_1"]) {
      assert.equal(subsLib.parseSubOrderId(id), null, id);
    }
  });
});

describe("two pools of slots", () => {
  const NOW = 1_790_000_000_000;
  const PHONES = [device(PHONE, "iphone", 1), device(MAC, "mac", 2)];

  test("a router holds a router slot, the phones theirs, each until its own date", () => {
    const list = [device(PHONE, "iphone", 1), device(ROUTER, "router", 9), device(MAC, "mac", 2)];
    const a = cap.deviceAccess(list, [plan3(10, NOW), router(300, NOW)], NOW);
    assert.deepEqual(a.map((x) => [x.uuid, x.state, x.until]), [
      [PHONE, "active", NOW + 10 * DAY],
      [ROUTER, "active", NOW + 300 * DAY],
      [MAC, "active", NOW + 10 * DAY],
    ]);
  });

  test("free phone slots, add-ons and bonuses do not carry a router", () => {
    for (const ordinary of [plan3(20, NOW), sub("device", 1, 20, NOW), sub("referral", 1, 14, NOW)]) {
      assert.equal(cap.deviceAccess([device(ROUTER, "router", 1)], [ordinary], NOW)[0].state, "expired", ordinary.kind);
    }
  });

  test("a router plan does not carry a phone", () => {
    const a = cap.deviceAccess([...PHONES, device(ROUTER, "router", 3)], [router(30, NOW), plan3(-1, NOW)], NOW);
    assert.deepEqual(a.map((x) => x.state), ["expired", "expired", "active"]);
  });

  test("one plan, two routers: the newer works, the older is paused; the phones are not asked", () => {
    const list = [device(OLD_ROUTER, "router", 1), device(ROUTER, "router", 2), ...PHONES];
    const a = cap.deviceAccess(list, [router(30, NOW), plan1(30, NOW)], NOW);
    assert.deepEqual(a.map((x) => x.state), ["paused", "active", "paused", "active"]);
  });

  test("an account without a router reads the same with the kinds left out, as before the plan existed", () => {
    const list = [...PHONES, device(OLD_ROUTER, "tv", 3), device(ROUTER, "", 4)];
    for (const own of [[plan3(20, NOW)], [plan1(5, NOW), sub("device", 1, 9, NOW)], [plan3(-2, NOW), sub("referral", 1, 14, NOW)], []]) {
      const unlabelled = own.map(({ slots, expiresAt }) => ({ slots, expiresAt }));
      assert.deepEqual(cap.deviceAccess(list, own, NOW), cap.deviceAccess(list, unlabelled, NOW));
      const s = subsLib.summarize(own, NOW);
      assert.equal(s.maxExpiry, subsLib.maxActiveExpiry(own, NOW));
      assert.deepEqual(s.router, { activeSlots: 0, hasActive: false, maxExpiry: 0, nextExpiry: 0, daysRemaining: 0 });
    }
  });

  test("the summary counts them apart and lists them together", () => {
    const s = subsLib.summarize([router(300, NOW), plan3(10, NOW)], NOW);
    assert.deepEqual([s.activeSlots, s.daysRemaining, s.router.activeSlots, s.router.daysRemaining], [3, 10, 1, 300]);
    assert.deepEqual(s.subs.map((x) => x.kind), ["plan3", "router"]);
    assert.equal(subsLib.activePlanKindOf([router(300, NOW)], NOW), null, "a router plan is not a tier of the phones");
  });

  test("the nodes' list: each device with its own date, a lapsed router with the router's", () => {
    const profiles = [device(PHONE, "iphone", 1), device(ROUTER, "router", 2)];
    const dates = (...own) => Object.fromEntries(accessPairs([{ profiles, subs: own }], NOW).pairs.map((p) => [p.uuid, p.until]));
    assert.deepEqual(dates(plan1(10, NOW), router(300, NOW)), { [PHONE]: NOW + 10 * DAY, [ROUTER]: NOW + 300 * DAY });
    assert.deepEqual(dates(plan1(10, NOW), router(-2, NOW)), { [PHONE]: NOW + 10 * DAY, [ROUTER]: NOW - 2 * DAY });
    assert.deepEqual(dates(plan1(10, NOW)), { [PHONE]: NOW + 10 * DAY }, "a router that never had a plan is not listed");
  });

  test("two accounts become one: both keep the routers they paid for", () => {
    const all = JSON.parse(planSubsMove([router(30, NOW)], [router(90, NOW), plan1(5, NOW)], NOW).nextTo);
    assert.equal(subsLib.activeSlots(all, NOW, "router"), 2);
    assert.equal(subsLib.activeSlots(all, NOW), 1);
  });
});

describe("the panels", () => {
  test("each device gets the end of its own slot; a router without its plan is switched off", async () => {
    seed(plan1(10), router(300));
    const pushed = async () => {
      const got = {};
      await syncAllExpiry(USER, { updateClient: async (c) => void (got[c.uuid] = c.expiryTimeMs) });
      return got;
    };
    const ends = Object.fromEntries(subs().map((s) => [s.kind, s.expiresAt]));
    assert.deepEqual(await pushed(), { [PHONE]: ends.plan1, [ROUTER]: ends.router });
    setSubs(plan3(10));
    const got = await pushed();
    assert.ok(got[ROUTER] <= Date.now(), "free phone slots do not keep the router on");
    assert.ok(got[PHONE] > Date.now() + 9 * DAY);
  });

  test("a new device is given the date and the room of its own pool", async () => {
    seed(plan1(10), router(300));
    const [p, r] = subs().map((s) => s.expiresAt);
    assert.equal(await calcExpiryForUser(USER, "device"), p);
    assert.equal(await calcExpiryForUser(USER, "router"), r);
    assert.equal(await calcExpiryForUser(USER), r, "the account: the furthest of all");
    mem.store.set(`profiles:${USER}`, "[]");
    setSubs(plan3(10));
    assert.equal((await canCreateProfileAsync(USER, "device")).ok, true);
    assert.equal((await canCreateProfileAsync(USER, "router")).ok, false);
  });
});

describe("a paid order", () => {
  const ORDER = `sub_router_6_${USER}_1790000000000`;
  const md5 = (s) => createHash("md5").update(s).digest("hex");
  const notify = (amount, orderId = ORDER) =>
    fkNotify(
      new Request("https://kovra.test/api/freekassa/notify", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded", "cf-connecting-ip": [...FK_IPS][0] },
        body: new URLSearchParams({ MERCHANT_ID: SHOP_ID, AMOUNT: amount, MERCHANT_ORDER_ID: orderId, intid: "1", CUR_ID: "32", SIGN: md5(`${SHOP_ID}:${amount}:${SECRET2}:${orderId}`) }),
      }),
    );

  test("is granted once as a router plan, beside the phones' plan", async () => {
    setSubs(plan3(20));
    for (let i = 0; i < 2; i += 1) assert.equal((await notify("67.50")).status, 200);
    assert.deepEqual(subs().map((s) => [s.kind, s.slots]), [["plan3", 3], ["router", 1]]);
    assert.equal(Math.round((subs()[1].expiresAt - Date.now()) / DAY), 180);
    assert.equal(Math.round((subs()[0].expiresAt - Date.now()) / DAY), 20, "the phones' plan is untouched");
  });

  test("a renewal extends the same plan", async () => {
    const plan = subsLib.resolvePlan("router", 1);
    await subsLib.applyPlanPurchase(USER, plan);
    await subsLib.applyPlanPurchase(USER, plan);
    assert.equal(subs().length, 1);
    assert.equal(Math.round((subs()[0].expiresAt - Date.now()) / DAY), 60);
  });

  test("the receipt names the router and its own date, and the phones theirs", () => {
    const NOW = 1_790_000_000_000;
    const own = [plan3(20, NOW), router(180, NOW)];
    const order = subsLib.parseSubOrderId(ORDER);
    assert.equal(orderSummary(order), "Router · 6 mo");
    assert.deepEqual(purchaseReceipt(order, own, NOW), { slots: 1, untilMs: NOW + 180 * DAY, slotsLine: "📶 Active routers: <b>1</b>" });
    for (const other of [`sub_plan3_1_${USER}_1`, `dev_${USER}_1`]) {
      assert.deepEqual(purchaseReceipt(subsLib.parseSubOrderId(other), own, NOW), { slots: 3, untilMs: NOW + 20 * DAY, slotsLine: "📱 Active devices: <b>3</b>" });
    }
  });
});

describe("from the balance", () => {
  const deps = (extra = {}) => ({ syncExpiry: async () => {}, rewardReferrer: async () => {}, ...extra });
  const buy = (kind, term, requestId, extra) => wallet.purchaseFromWallet({ userId: USER, product: { kind, term }, requestId, source: "web" }, deps(extra));
  const cents = () => Number(mem.store.get(`balance_usd:${USER}`) ?? 0);

  test("bought beside a running plan, for exactly its price", async () => {
    assert.deepEqual(wallet.parseWalletProduct("router", "12"), { kind: "router", term: 12 });
    mem.store.set(`balance_usd:${USER}`, "10000");
    setSubs(plan3(20));
    const r = await buy("router", 12, "req-router-0001");
    assert.equal(r.status, "ok", JSON.stringify(r));
    assert.equal(cents(), 100);
    assert.deepEqual(subs().map((s) => s.kind), ["plan3", "router"]);
  });

  test("one cent short buys nothing", async () => {
    mem.store.set(`balance_usd:${USER}`, "1499");
    const r = await buy("router", 1, "req-router-0002");
    assert.notEqual(r.status, "ok");
    assert.equal(cents(), 1499);
    assert.deepEqual(subs(), []);
  });

  test("a router plan does not stand in the way of a phone plan, and is not one for an extra slot", async () => {
    mem.store.set(`balance_usd:${USER}`, "2000");
    setSubs(router(20));
    const slot = await buy("device", 1, "req-router-0003");
    assert.deepEqual([slot.status, slot.reason], ["conflict", "no_plan"]);
    assert.equal((await buy("plan1", 1, "req-router-0004")).status, "ok");
    assert.equal(cents(), 1500);
  });

  test("off sale: refused and nothing taken, but a purchase already made keeps its answer", async () => {
    mem.store.set(`balance_usd:${USER}`, "5000");
    const off = { offered: (kind) => kind !== "router" };
    assert.equal((await buy("router", 1, "req-router-0005")).status, "ok");
    assert.equal((await buy("router", 1, "req-router-0005", off)).status, "ok", "the replay");
    const r = await buy("router", 1, "req-router-0006", off);
    assert.deepEqual([r.status, r.reason], ["error", "invalid_request"]);
    assert.equal(cents(), 3500);
    assert.equal(Math.round((subs()[0].expiresAt - Date.now()) / DAY), 30);
  });
});

describe("the links", () => {
  const feed = (route, token, ua, hwid, suffix = "") =>
    route(new NextRequest(`https://kovra.test/api/sub/${token}${suffix}`, { headers: { "user-agent": ua, ...(hwid ? { "x-hwid": hwid } : {}) } }), {
      params: Promise.resolve({ token }),
    });
  const ROUTES = [
    ["/api/sub/<token>", subFeed, ""],
    ["/api/sub/<token>/vless", vlessFeed, "/vless"],
  ];

  for (const [name, route, suffix] of ROUTES) {
    test(`${name}: our router package is refused a phone's link and does not bind it`, async () => {
      seed(plan3(20), router(20));
      for (const token of [PHONE_TOKEN, LEGACY_TOKEN]) {
        const res = await feed(route, token, ROUTER_UA, "router-1", suffix);
        assert.equal(res.status, 403, token);
        assert.deepEqual(await res.json(), { error: "router_slot_required" });
        assert.equal(mem.store.has(`sub:${token}:hwid`), false);
      }
      assert.equal((await feed(route, PHONE_TOKEN, PHONE_UA, "phone-1", suffix)).status, 200, "the phone still takes it");
    });

    test(`${name}: its own link works while the router plan runs, whatever the phones have`, async () => {
      seed(router(20));
      const ok = await feed(route, ROUTER_TOKEN, ROUTER_UA, "router-1", suffix);
      assert.equal(ok.status, 200);
      const served = await ok.text();
      assert.ok(served.includes(ROUTER) || Buffer.from(served, "base64").toString().includes(ROUTER), "the router's own key");
      setSubs(plan3(20));
      const none = await (await feed(route, ROUTER_TOKEN, ROUTER_UA, "router-1", suffix)).text();
      assert.ok(!none.includes(ROUTER) && !Buffer.from(none, "base64").toString().includes(ROUTER), "three free phone slots give a router nothing");
    });
  }

  test("the account-wide link of old never lists a router", async () => {
    seed(plan3(20), router(20));
    const text = await (await feed(vlessFeed, LEGACY_TOKEN, "Happ/3.0", null, "/vless")).text();
    const all = text + Buffer.from(text, "base64").toString();
    assert.ok(all.includes(PHONE));
    assert.ok(!all.includes(ROUTER));
  });

  test("the app's signed list and credential: 403 on a phone's link, not on its own", async () => {
    seed(plan3(20), router(20));
    const deps = {
      ...endpoint.defaultWatafastEndpointDeps(),
      env: { WATAFAST_MANIFEST_KEY: Buffer.alloc(32, 9).toString("base64"), WATAFAST_MANIFEST_KID: "kw1" },
      rateLimit: async () => ({ ok: true, retryAfter: 0 }),
    };
    const ask = (token, ua) =>
      endpoint.handleManifest(new Request(`https://kovra.test/api/watafast/v1/${token}`, { headers: { "user-agent": ua, "x-hwid": "router-1" } }), token, deps);
    const refused = await ask(PHONE_TOKEN, ROUTER_UA);
    assert.equal(refused.status, 403);
    assert.deepEqual(await refused.json(), { error: "router_slot_required" });
    assert.equal(mem.store.has(`sub:${PHONE_TOKEN}:hwid`), false);
    assert.equal((await ask(ROUTER_TOKEN, ROUTER_UA)).status, 200);
    assert.equal((await ask(PHONE_TOKEN, PHONE_UA)).status, 200);
  });

  test("the router package is known by its agent and by nothing near it", () => {
    for (const ua of [ROUTER_UA, "Kovra-Desktop/1.0.0 (OpenWrt x86_64)", "Kovra-Desktop/1.0.0 (OpenWrt)"]) {
      assert.ok(isRouterAppUa(ua) && isOwnAppUa(ua) && !isStoreAppUa(ua), ua);
      assert.equal(offer.needsRouterSlot(ua), true);
    }
    for (const ua of [null, "", PHONE_UA, "Kovra-Desktop/0.3.46 (windows)", "Kovra-Desktop/0.3.46 (linux)", "Kovra-Desktop/1 (OpenWrtish)", "Happ/3.0 (OpenWrt)", "Mozilla/5.0 (X11; Linux) OpenWrt"]) {
      assert.equal(offer.needsRouterSlot(ua), false, String(ua));
    }
  });
});

describe("the code for the app", () => {
  beforeEach(() => {
    mem.registerScript(PAIR_CODE_REDEEM_SCRIPT, (api, keys, args) =>
      runPairCodeRedeem(
        {
          getdel: (key) => {
            const value = api.get(key);
            if (value !== null) api.del(key);
            return value;
          },
          get: (key) => api.get(key),
          set: (key, value) => api.set(key, value),
        },
        keys,
        args,
      ),
    );
    seed(plan3(20), router(20));
  });
  const redeem = async (uuid, ua) => {
    const issued = await issuePairCodeForDevice({ userId: USER, deviceId: uuid });
    assert.equal(issued.ok, true);
    const res = await redeemCode(
      new Request("https://kovravpn.com/api/pair/code", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "client-a", "user-agent": ua },
        body: JSON.stringify({ code: issued.code }),
      }),
    );
    return { status: res.status, body: await res.json() };
  };
  const claims = () => [...mem.store.keys()].filter((k) => k.includes("claim"));

  test("a phone's code typed on a router: 403, and the phone keeps its link", async () => {
    const r = await redeem(PHONE, ROUTER_UA);
    assert.deepEqual(r, { status: 403, body: { error: "router_slot_required" } });
    assert.deepEqual(claims(), []);
  });

  test("its own code gives its own link; a phone's code still works on a phone", async () => {
    const own = await redeem(ROUTER, ROUTER_UA);
    assert.equal(own.status, 200, JSON.stringify(own.body));
    assert.ok(JSON.stringify(own.body).includes(ROUTER_TOKEN));
    assert.equal((await redeem(PHONE, PHONE_UA)).status, 200);
  });
});

describe("the reminders", () => {
  const run = async () => {
    const res = await cron(new NextRequest("https://kovra.test/api/cron/expiry-check", { headers: { authorization: `Bearer ${CRON}` } }));
    assert.equal(res.status, 200);
    return (await res.json()).stats;
  };
  beforeEach(() => mem.store.set(`user:${USER}`, JSON.stringify({ authMethod: "telegram", telegramId: 100000001, createdAt: 1 })));

  test("the router's last day is told while the phones run on, once", async () => {
    setSubs(plan3(200), router(0.5));
    assert.equal((await run()).notified_1d, 1);
    assert.equal((await run()).notified_1d, 0);
    assert.ok(mem.store.has(`expiry_notified_1d_router:${USER}`));
    assert.ok(!mem.store.has(`expiry_notified_1d:${USER}`));
    assert.match(JSON.stringify(sent), /router/i);
  });

  test("the phones' last day is told while the router runs on, in the words of before", async () => {
    setSubs(plan3(0.5), router(200));
    assert.equal((await run()).notified_1d, 1);
    assert.ok(mem.store.has(`expiry_notified_1d:${USER}`));
    assert.doesNotMatch(JSON.stringify(sent), /router/i);
  });

  test("both lapsed: one message each", async () => {
    setSubs(plan3(-1), router(-2));
    assert.equal((await run()).notified_expired, 2);
    assert.equal((await run()).notified_expired, 0);
  });
});

describe("the cabinet", () => {
  const ask = async () => {
    const sid = await createSession(USER, true);
    const res = await accountPost(new NextRequest("https://kovra.test/api/account", { method: "POST", headers: { cookie: `sid=${sid}`, "content-type": "application/json" }, body: "{}" }));
    assert.equal(res.status, 200);
    return res.json();
  };

  test("the account answers with the two kinds apart and the router's prices", async () => {
    seed(plan3(20), router(300));
    const { account: a, pricing } = await ask();
    assert.deepEqual([a.activeSlots, a.devices, a.router.slots, a.router.hasActive], [3, 1, 1, true]);
    assert.ok(a.router.maxExpiry > a.maxExpiry, "a router paid for a year does not lengthen the phones' date");
    assert.equal(pricing.router["12"].total, 99);
  });

  test("the chooser: the router stands beside the plan that runs", () => {
    assert.deepEqual(plans.offeredKinds(null, true), ["plan3", "plan1", "router"]);
    assert.deepEqual(plans.offeredKinds("plan1", true), ["plan1", "router"]);
    assert.deepEqual(plans.offeredKinds("plan1", false), ["plan1"]);
    assert.equal(plans.effectiveKind("router", "plan3", true), "router");
    assert.equal(plans.effectiveKind("router", "plan3", false), "plan3");
    assert.equal(plans.effectiveKind("plan3", "plan1", true), "plan1");
  });

  test("slots are counted apart; an answer of an older server has no routers", () => {
    const list = [{ deviceType: "iphone" }, { deviceType: "router" }];
    assert.deepEqual(plans.slotRooms({ activeSlots: 3, router: { slots: 1 } }, list), { device: { used: 1, slots: 3, free: 2 }, router: { used: 1, slots: 1, free: 0 } });
    assert.deepEqual(plans.slotRooms({ activeSlots: 3 }, list).router, { used: 1, slots: 0, free: 0 });
    assert.deepEqual(plans.slotRooms(null, []).device, { used: 0, slots: 0, free: 0 });
  });
});
