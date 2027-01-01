// tests/router-device.test.mjs — run: npm test
//
// "Router" as a device type of the cabinet, with the choice switched ON
// (NEXT_PUBLIC_ROUTER_INSTALL_URL set before the modules load). The switched
// off case of the create route is in tests/vpn-create-pool.test.mjs; the bots
// are in tests/bot-v2-webhook.test.mjs and tests/app-links.test.mjs.
//
// Pinned here:
//   * the switch is an https address and nothing else: a typo or "true"
//     leaves the choice off, so it is never on with nowhere to install from;
//   * the picker: the router is last, and absent when it is not offered;
//   * the create route records the type;
//   * the words: the steps and the dialog name the buttons of the router's
//     own page (Russian in ru, English elsewhere) and say to turn Kovra on,
//     which signing in alone does not do;
//   * a router's card has no link, no QR code and no scanner, but keeps the
//     reset and the deletion like any device.

import { test, describe, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const INSTALL_URL = "https://kovra.test/router";
const INTERNAL = ["kovra", "internal", "router", "test"].join("-");
process.env.NEXT_PUBLIC_ROUTER_INSTALL_URL = ` ${INSTALL_URL} `;
process.env.INTERNAL_API_KEY = INTERNAL; // read at module load by auth.ts
process.env.KOVRA_STATIC_PANELS = JSON.stringify([
  { key: "de", url: "https://panel.kovra.test/base", inboundId: 2, token: ["panel", "token", "test"].join("-") },
]);

import { setRedisModule } from "./support/load-ts.mjs";
setRedisModule(new URL("./support/memory-redis.mjs", import.meta.url));
const mem = await import("./support/memory-redis.mjs");
const { registerUuidPoolScripts } = await import("./support/uuid-pool-twin.mjs");
const poolBody = await import("../src/lib/uuid-pool-body.ts");

const { features, httpsUrlOrNull } = await import("../src/lib/features.ts");
const { DEVICE_DEFS, detectPlatform, isDeviceId, pickerOrder } = await import("../src/lib/dashboard/devices.ts");
const { newDeviceType, getDeviceLabel } = await import("../src/lib/accounts.ts");
const { DASH_DICT } = await import("../src/lib/dash-i18n.ts");
const { NextRequest } = await import("next/server");
const { POST: create } = await import("../src/app/api/vpn/create/route.ts");

const LANGS = ["en", "ru", "es", "de", "fr"];
const read = (path) => readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");

describe("the switch", () => {
  test("an https address turns the choice on, trimmed", () => {
    assert.equal(features.routerInstallUrl, INSTALL_URL);
    assert.equal(httpsUrlOrNull("https://kovravpn.com/guides/router#install"), "https://kovravpn.com/guides/router#install");
  });

  test("anything else leaves it off", () => {
    for (const raw of [undefined, "", "   ", "true", "1", "/guides/router", "kovravpn.com/router", "http://kovravpn.com/router", "javascript:alert(1)", "data:text/html,x", "https://", "https://user:pass@kovravpn.com/"]) {
      assert.equal(httpsUrlOrNull(raw), null, String(raw));
    }
  });

  test("the picker and the create route ask the same switch", () => {
    assert.match(read("components/dashboard/DevicePicker.tsx"), /pickerOrder\(platform, withRouter\)/);
    assert.match(read("components/dashboard/DevicesSection.tsx"), /routerPickable\(features\.routerInstallUrl !== null, p\.onRouterPlan !== null, p\.routerRoom\)/);
    assert.match(read("app/api/vpn/create/route.ts"), /newDeviceType\(body\.deviceType, features\.routerInstallUrl !== null\)/);
  });
});

describe("the picker", () => {
  test("not offered: the five tiles as before, the visitor's own first", () => {
    assert.deepEqual(pickerOrder(null, false), ["android", "iphone", "mac", "windows", "tv"]);
    assert.deepEqual(pickerOrder("mac", false), ["mac", "android", "iphone", "windows", "tv"]);
  });

  test("offered: the router is last, whatever the visitor's own platform", () => {
    assert.deepEqual(pickerOrder(null, true), ["android", "iphone", "mac", "windows", "tv", "router"]);
    assert.deepEqual(pickerOrder("windows", true), ["windows", "android", "iphone", "mac", "tv", "router"]);
  });

  test("a router is a known device with a name in every language, and no browser is one", () => {
    assert.ok(isDeviceId("router"));
    for (const lang of LANGS) assert.ok(DASH_DICT[lang][DEVICE_DEFS.router.nameKey], lang);
    assert.equal(detectPlatform("Mozilla/5.0 (X11; Linux aarch64) OpenWrt"), null);
  });
});

describe("the device type of a new device", () => {
  test("a router only while it is offered; own properties only", () => {
    assert.equal(newDeviceType("router", true), "router");
    assert.equal(newDeviceType(" router ", true), "router");
    assert.equal(newDeviceType("router", false), "");
    assert.equal(newDeviceType("iphone", false), "iphone");
    for (const raw of ["Router", "toaster", "", "constructor", "__proto__", "toString", undefined, null, 7, {}, ["router"]]) {
      assert.equal(newDeviceType(raw, true), "", JSON.stringify(raw));
    }
  });

  test("the lists of the old bot name it", () => {
    assert.equal(getDeviceLabel([{ uuid: "a", clientEmail: "a", vlessUrl: "", createdAt: 1, deviceType: "router" }], 0), "Router");
  });
});

describe("POST /api/vpn/create with the choice on", () => {
  const USER = "tg_100000077";
  const realFetch = globalThis.fetch;

  beforeEach(() => {
    mem.reset();
    registerUuidPoolScripts(mem, poolBody);
    mem.store.set(
      "inbounds:registry",
      JSON.stringify([{ key: "de", label: "Germany", enabled: true, priority: 0, source: "static", address: "de.kovra.test", port: 8443, serverName: "cover.kovra.test", publicKey: "TESTPUBLICKEYTESTPUBLICKEYTESTPUBLICKEY0000", shortId: "ab" }]),
    );
    mem.store.set(`subs:${USER}`, JSON.stringify([{ id: "p1", kind: "plan3", slots: 3, createdAt: 1, expiresAt: Date.now() + 30 * 86_400_000 }]));
    globalThis.fetch = async (url) => {
      if (String(url).startsWith("https://panel.kovra.test/base/panel/api/clients/")) return Response.json({ success: true });
      throw new Error(`unexpected fetch in test: ${url}`);
    };
  });
  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  const make = (deviceType) =>
    create(
      new NextRequest("https://kovra.test/api/vpn/create", {
        method: "POST",
        headers: { "content-type": "application/json", "x-internal-key": INTERNAL },
        body: JSON.stringify({ userId: USER, deviceType }),
      }),
    );
  const sub = (kind, slots) => ({ id: kind, kind, slots, createdAt: 1, expiresAt: Date.now() + 30 * 86_400_000 });
  const setSubs = (...subs) => mem.store.set(`subs:${USER}`, JSON.stringify(subs));
  const types = () => JSON.parse(mem.store.get(`profiles:${USER}`) ?? "[]").map((p) => p.deviceType);

  test("with a router plan the device is recorded as a router and takes its slot", async () => {
    setSubs(sub("plan3", 3), sub("router", 1));
    assert.equal((await make("router")).status, 200);
    assert.deepEqual(types(), ["router"]);
  });

  test("free phone slots do not make room for a router", async () => {
    const res = await make("router"); // plan3 alone, three free slots
    assert.equal(res.status, 403);
    assert.match((await res.json()).error, /router plan/);
    assert.deepEqual(types(), []);
  });

  test("a router plan does not make room for a phone, and covers one router", async () => {
    setSubs(sub("router", 1));
    assert.equal((await make("iphone")).status, 403);
    assert.equal((await make("router")).status, 200);
    assert.equal((await make("router")).status, 403);
    assert.deepEqual(types(), ["router"]);
  });

  test("a router does not take a phone's slot", async () => {
    setSubs(sub("plan1", 1), sub("router", 1));
    assert.equal((await make("router")).status, 200);
    assert.equal((await make("iphone")).status, 200);
    assert.equal((await make("mac")).status, 403);
    assert.deepEqual(types().sort(), ["iphone", "router"]);
  });
});

describe("the words", () => {
  test("they name the buttons of the router's own page", () => {
    // router: luci-app-kovra/.../view/kovra/main.js speaks Russian and English.
    assert.match(DASH_DICT.ru.router_code_body, /«Войти»/);
    assert.match(DASH_DICT.ru.router_step3_b, /«Включить»/);
    for (const lang of ["en", "es", "de", "fr"]) {
      assert.ok(DASH_DICT[lang].router_code_body.includes("Sign in"), lang);
      assert.ok(DASH_DICT[lang].router_step3_b.includes("Turn on"), lang);
    }
    for (const lang of LANGS) {
      assert.ok(DASH_DICT[lang].router_step1_b.includes("OpenWrt 24.10"), lang);
    }
    const text = read("components/dashboard/RouterText.tsx");
    assert.match(text, /ROUTER_MENU = "Services - Kovra"/);
    assert.match(text, /ROUTER_LOGIN_COMMAND = "kovra-router login"/);
  });

  test("no word a public text of Kovra must not have, and no long dash", () => {
    for (const lang of LANGS) {
      for (const [key, value] of Object.entries(DASH_DICT[lang])) {
        if (!/router/.test(key)) continue;
        assert.doesNotMatch(value, /VPN|обход|блокиров|РКН|[—–]/i, `${lang}.${key}`);
      }
    }
  });
});

describe("the card of a router", () => {
  const card = read("components/dashboard/DeviceCard.tsx");

  test("it offers the code instead of the link, the QR code and the scanner", () => {
    const [router, app] = card.slice(card.indexOf("{isRouter ? (\n")).split("\n      ) : (\n");
    const [paused, running] = router.split(") : slotPaused ? null : (\n");
    assert.match(paused, /^\{isRouter \? \(\n\s+paused \? \(/);
    assert.match(paused, /onClick=\{onRouterPlan\}/, "a router without its plan leads to that plan");
    assert.doesNotMatch(paused, /router_get_code/, "a paused card does not send people for a code");
    assert.match(running, /t\.router_get_code/);
    assert.match(router, /t\.router_get_code/);
    assert.match(router, /onClick=\{onRequestAppCode\}/);
    assert.doesNotMatch(router, /CopyField|QrToggle|openInHapp/);
    assert.match(app, /CopyField/);
    assert.match(card, /subUrl && !isRouter \? \[\{ id: "scan"/);
  });

  test("the reset and the deletion are its own words over the same buttons", () => {
    const view = read("components/dashboard/DashboardView.tsx");
    assert.match(view, /isRouter\(confirmReset\) \? t\.router_reset_note : t\.reset_hwid_note/);
    assert.match(view, /isRouter\(confirmDelete\?\.uuid\) \? t\.router_delete_body : t\.delete_body/);
    assert.match(card, /isRouter \? t\.router_reset_done : t\.reset_hwid_done/);
  });
});

const plans = await import("../src/lib/dashboard/plans.ts");
const homeCopy = await import("../src/lib/home-copy.ts");
const landingCopy = await import("../src/lib/landing-copy.ts");

const NOW = Date.now();
const LATER = NOW + 30 * 864e5;
const sub = (kind) => ({ id: kind, kind, slots: 1, createdAt: NOW, expiresAt: LATER });
const device = (deviceType) => ({ uuid: deviceType, clientEmail: "x", vlessUrl: "", createdAt: NOW, deviceType });
const accountOf = (subs, routerExpiry = LATER) => ({
  plan: "free", activeSlots: 0, hasActive: false, maxExpiry: 0, nextExpiry: 0, daysRemaining: 0, devices: 0, subs,
  router: { ...plans.NO_ROUTER_ACCESS, maxExpiry: routerExpiry },
});

describe("the plan the chooser opens on", () => {
  test("the router's when it is the only plan, running or left as a router card", () => {
    assert.equal(plans.startsOnRouter(accountOf([sub("router")]), [], true), true);
    assert.equal(plans.startsOnRouter(accountOf([sub("router"), sub("referral")]), [device("router")], true), true);
    assert.equal(plans.startsOnRouter(accountOf([], 0), [device("router")], true), true);
  });

  test("the ordinary one once there is any sign of an ordinary plan, or nothing at all", () => {
    assert.equal(plans.startsOnRouter(accountOf([sub("router"), sub("plan1")]), [], true), false);
    assert.equal(plans.startsOnRouter(accountOf([sub("router")]), [device("iphone")], true), false);
    assert.equal(plans.startsOnRouter(accountOf([], 0), [], true), false);
    assert.equal(plans.startsOnRouter(accountOf([sub("router")]), [], false), false);
    assert.equal(plans.startsOnRouter(null, [], true), false);
  });

  test("a picked plan is not replaced by the default", () => {
    assert.match(read("components/dashboard/DashboardView.tsx"), /!kindPicked && startsOnRouter\(/);
  });
});

describe("the add tile and the router slot", () => {
  const room = (used, slots) => ({ used, slots, free: Math.max(0, slots - used) });

  test("a free router slot alone is named as a router's", () => {
    assert.deepEqual(plans.addRoom(room(3, 3), room(0, 1), true), { free: 1, routerOnly: true });
    assert.deepEqual(plans.addRoom(room(1, 3), room(0, 1), true), { free: 3, routerOnly: false });
    assert.deepEqual(plans.addRoom(room(3, 3), room(1, 1), true), { free: 0, routerOnly: false });
  });

  test("the no-slot panel takes a cell only beside an odd one", () => {
    assert.equal(plans.noSlotFillsCell(3, false, false), true);
    assert.equal(plans.noSlotFillsCell(2, true, false), true);
    assert.equal(plans.noSlotFillsCell(3, true, false), false);
    assert.equal(plans.noSlotFillsCell(3, true, true), true);
  });

  test("a taken router slot disables the tile, and the note is in every language", () => {
    assert.match(read("components/dashboard/DevicePicker.tsx"), /disabled=\{pending !== null \|\| taken\}/);
    for (const lang of LANGS) {
      for (const key of ["router_taken", "router_add", "router_slot_free"]) assert.ok(DASH_DICT[lang][key].length > 0, `${lang}.${key}`);
    }
  });
});

describe("the public answer about devices", () => {
  test("names the router plan in every language and on /vless", () => {
    for (const lang of LANGS) {
      const copy = homeCopy.homeCopyFor(lang);
      const answers = homeCopy.homeFaq(lang).map((f) => f.a);
      assert.ok(answers.includes(`${copy.faq_devices_a} ${copy.faq_devices_router}`), lang);
    }
    const two = landingCopy.VLESS_FAQ.find((f) => /two devices/.test(f.q));
    assert.ok(two.a.endsWith(homeCopy.homeCopyFor("en").faq_devices_router), two.a);
  });
});
