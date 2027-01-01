// tests/kovra-app.test.mjs — run: npm test
//
// Our own app on the site: which builds /apps and the cabinet list, where a
// download leads, and that every language names every build. A name that is
// not in the release must never become an address.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import "./support/load-ts.mjs";

const { APP_BUILDS, APP_SUMS_HREF, APP_VERSION, TESTFLIGHT_URL, appSystem, appGroups, releaseFileUrl } = await import("../src/lib/kovra-app.ts");
const { APPS } = await import("../src/i18n/apps.ts");
const { DASH_DICT } = await import("../src/lib/dash-i18n.ts");
const { KOVRA_ROWS, kovraFirst, rowsFor } = await import("../src/lib/dashboard/apps.ts");
const { GET } = await import("../src/app/download/[version]/[file]/route.ts");

const LANGS = ["en", "ru", "es", "de", "fr"];
const BASE = `https://github.com/Piska-Kiska/kovravpn/releases/download/app-v${APP_VERSION}/`;
const get = (version, file) => GET(new Request("https://kovravpn.com/download"), { params: Promise.resolve({ version, file }) });

test("every file on a page leads to that file of the release", async () => {
  const files = APP_BUILDS.filter((b) => b.file !== null);
  assert.equal(files.length, 6);
  for (const href of [...files.map((b) => b.href), APP_SUMS_HREF]) {
    const [, root, version, file] = href.split("/");
    assert.equal(root, "download");
    const res = await get(version, file);
    assert.equal(res.status, 302, href);
    assert.equal(res.headers.get("location"), BASE + file);
  }
});

test("anything else is not found and leads nowhere", async () => {
  const known = APP_BUILDS.find((b) => b.id === "win-x64").file;
  for (const [version, file] of [
    [`v${APP_VERSION}`, "Kovra.exe"],
    [`v${APP_VERSION}`, "../../../evil"],
    [`v${APP_VERSION}`, "//evil.example/x"],
    [`v${APP_VERSION}`, known.toLowerCase()],
    [`v${APP_VERSION}`, "__proto__"],
    [`v${APP_VERSION}`, ""],
    ["v0.0.1", known],
    [APP_VERSION, known],
    ["", ""],
  ]) {
    assert.equal(releaseFileUrl(version, file), null, `${version}/${file}`);
    const res = await get(version, file);
    assert.equal(res.status, 404);
    assert.equal(res.headers.get("location"), null);
  }
});

test("the iPhone build is Apple's public invitation, never a file", () => {
  const iphone = APP_BUILDS.find((b) => b.id === "iphone");
  assert.equal(iphone.file, null);
  assert.equal(iphone.href, TESTFLIGHT_URL);
  assert.match(TESTFLIGHT_URL, /^https:\/\/testflight\.apple\.com\/join\/[A-Za-z0-9]{8}$/);
});

test("the visitor's system", () => {
  const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15";
  assert.equal(appSystem("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)"), "iphone");
  assert.equal(appSystem(MAC, 0), "mac");
  assert.equal(appSystem(MAC, 5), "iphone", "an iPad calls itself a Mac");
  assert.equal(appSystem("Mozilla/5.0 (Windows NT 10.0; Win64; x64)", 10), "windows", "a laptop with a touch screen");
  assert.equal(appSystem("Mozilla/5.0 (Linux; Android 16; Pixel 9)"), "android");
  assert.equal(appSystem("Mozilla/5.0 (X11; Linux x86_64)"), "linux");
  assert.equal(appSystem("Mozilla/5.0 (Web0S; Linux/SmartTV)"), null);
  assert.equal(appSystem(""), null);
});

test("the visitor's own builds come first and none is lost", () => {
  for (const system of ["iphone", "mac", "windows", "linux", "android", null]) {
    const groups = appGroups(system);
    assert.equal(new Set(groups.flatMap((g) => g.builds.map((b) => b.id))).size, APP_BUILDS.length);
    assert.ok(groups.every((g) => g.builds.length > 0 && g.builds.every((b) => b.system === g.system)));
    if (APP_BUILDS.some((b) => b.system === system)) assert.equal(groups[0].system, system);
  }
});

/** The app's own caption of the code field (its `pair.code.label`). */
const APP_CODE_FIELD = { en: "Code for the app", ru: "Код для приложения", es: "Código para la app", de: "Code für die App", fr: "Code pour l’application" };

test("every picture of the app is there, in both themes and every language", () => {
  for (const screen of ["phone-home", "phone-locations", "window-home", "window-sign-in"]) {
    for (const theme of ["dark", "light"]) {
      for (const lang of LANGS) {
        const url = new URL(`../public/apps/${screen}-${theme}-${lang}.webp`, import.meta.url);
        assert.ok(existsSync(url), `${screen} ${theme} ${lang}`);
      }
    }
  }
});

test("every language names every build, in the cabinet and on the page", () => {
  for (const lang of LANGS) {
    for (const b of APP_BUILDS) {
      assert.ok(APPS[lang].builds[b.id].name, `${lang} ${b.id}`);
      assert.ok(APPS[lang].builds[b.id].note, `${lang} ${b.id}`);
    }
    for (const r of KOVRA_ROWS) assert.ok(DASH_DICT[lang][r.labelKey], `${lang} ${r.key}`);
    assert.equal(APPS[lang].sign.length, 3);
    assert.ok(APPS[lang].sign[1].includes(DASH_DICT[lang].app_code), `${lang}: the page quotes the cabinet's button`);
    assert.ok(APPS[lang].sign[2].includes(APP_CODE_FIELD[lang]), `${lang}: the page quotes the app's field`);
    assert.ok(DASH_DICT[lang].app_code_body.includes(APP_CODE_FIELD[lang]), `${lang}: so does the cabinet`);
    assert.ok(APPS[lang].linux.includes("sudo apt install ./{deb}"), lang);
    assert.doesNotMatch(JSON.stringify(APPS[lang]), /—/, "short hyphens only");
  }
  for (const lang of ["en", "es", "de", "fr"]) assert.doesNotMatch(JSON.stringify(APPS[lang]), /[А-Яа-яЁё]/, lang);
});

test("the cabinet puts our app first only where it is out", () => {
  for (const p of ["iphone", "mac", "windows", null]) assert.equal(kovraFirst(p), true, String(p));
  for (const p of ["android", "tv"]) assert.equal(kovraFirst(p), false, p);
  assert.equal(rowsFor(KOVRA_ROWS, "windows")[0].key, "kovra-win-x64");
  assert.equal(rowsFor(KOVRA_ROWS, "mac")[0].key, "kovra-mac-arm");
});
