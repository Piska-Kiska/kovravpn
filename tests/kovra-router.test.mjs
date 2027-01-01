// tests/kovra-router.test.mjs — run: npm test
//
// Kovra for routers on the site: where the command and the files lead, that
// nothing else leads anywhere, and that the page says in every language what a
// person has to know before paying for a router plan.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "./support/load-ts.mjs";

const { ROUTER_INSTALL_COMMAND, ROUTER_PACKAGES, ROUTER_SUMS_HREF, ROUTER_VERSION, routerFileHref, routerReleaseUrl } = await import("../src/lib/kovra-router.ts");
const { APP_VERSION } = await import("../src/lib/kovra-app.ts");
const { ROUTER } = await import("../src/i18n/router.ts");
const { APPS } = await import("../src/i18n/apps.ts");
const { DASH_DICT } = await import("../src/lib/dash-i18n.ts");
const { ROUTER_META, TITLE_MAX, DESCRIPTION_MAX } = await import("../src/lib/site-meta.ts");
const { GET: download } = await import("../src/app/download/[version]/[file]/route.ts");
const { GET: installer } = await import("../src/app/router/install.sh/route.ts");

const LANGS = ["en", "ru", "es", "de", "fr"];
const BASE = `https://github.com/Piska-Kiska/kovravpn/releases/download/router-v${ROUTER_VERSION}/`;
const FILE_HOST = "https://release-assets.githubusercontent.com/";
const signed = (url) => `${FILE_HOST}${url.split("/").slice(-2).join("/")}?sig=x`;
const redirect = (location) => new Response(null, { status: 302, headers: location === null ? {} : { location } });

/** Runs `job` with GitHub answering as `answer` says; gives back what was asked of it. */
async function withGitHub(answer, job) {
  const realFetch = globalThis.fetch;
  const realError = console.error;
  const asked = [];
  const logged = [];
  globalThis.fetch = async (url, init = {}) => {
    asked.push({ url: String(url), redirect: init.redirect, cache: init.cache });
    return answer(String(url));
  };
  console.error = (line) => logged.push(line);
  try {
    await job();
  } finally {
    globalThis.fetch = realFetch;
    console.error = realError;
  }
  return { asked, logged };
}
const get = (version, file) => download(new Request("https://kovravpn.com/download"), { params: Promise.resolve({ version, file }) });

test("every file of the release leads to that file", async () => {
  const files = ROUTER_PACKAGES.flatMap((p) => p.files);
  assert.equal(files.length, 6);
  for (const href of [...files.map(routerFileHref), routerFileHref("install.sh"), ROUTER_SUMS_HREF]) {
    const [, root, release, file] = href.split("/");
    assert.equal(root, "download");
    const { asked, logged } = await withGitHub((url) => redirect(signed(url)), async () => {
      const res = await get(release, file);
      assert.equal(res.status, 302, href);
      assert.equal(res.headers.get("location"), signed(BASE + file));
      // The address lives five minutes: a browser keeps none of it, a CDN a moment.
      assert.equal(res.headers.get("cache-control"), "public, max-age=0, s-maxage=5");
    });
    assert.deepEqual(asked, [{ url: BASE + file, redirect: "manual", cache: "no-store" }]);
    assert.deepEqual(logged, []);
  }
});

test("a router is not sent to GitHub's own answer, whose header line OpenWrt 24.10 cannot read", async () => {
  await withGitHub((url) => redirect(signed(url)), async () => {
    for (const res of [await installer(), await get(`router-v${ROUTER_VERSION}`, "SHA256SUMS"), await get("router-v0.1.0", "SHA256SUMS")]) {
      assert.equal(new URL(res.headers.get("location")).host, "release-assets.githubusercontent.com");
    }
  });
});

test("when GitHub names no file address its own link is given, and the log says so", async () => {
  const answers = {
    "no redirect": () => new Response("busy", { status: 429 }),
    "a redirect without an address": () => redirect(null),
    "a stranger's host": () => redirect("https://evil.example/x"),
    "a look-alike host": () => redirect("https://release-assets.githubusercontent.com.evil.example/x"),
    "another port": () => redirect("https://release-assets.githubusercontent.com:8443/x"),
    "no encryption": () => redirect("http://release-assets.githubusercontent.com/x"),
    "a sign-in page": () => redirect("/login"),
    "a broken address": () => redirect("https://["),
    "no network": () => {
      throw new TypeError("fetch failed");
    },
  };
  for (const [name, answer] of Object.entries(answers)) {
    const { logged } = await withGitHub(answer, async () => {
      const res = await installer();
      assert.equal(res.status, 302, name);
      assert.equal(res.headers.get("location"), `${BASE}install.sh`, name);
      assert.equal(res.headers.get("cache-control"), "no-store", name);
    });
    assert.equal(logged.length, 1, name);
    assert.equal(JSON.parse(logged[0]).at, "release-file", name);
  }
});

test("the computers' files are sent on as before, GitHub is not asked", async () => {
  const { asked } = await withGitHub(() => redirect("https://evil.example/x"), async () => {
    const res = await get(`v${APP_VERSION}`, "SHA256SUMS.txt");
    assert.equal(res.headers.get("location"), `https://github.com/Piska-Kiska/kovravpn/releases/download/app-v${APP_VERSION}/SHA256SUMS.txt`);
  });
  assert.deepEqual(asked, []);
});

test("the installer's address is asked for at each request, not at build time", () => {
  const source = readFileSync(new URL("../src/app/router/install.sh/route.ts", import.meta.url), "utf8");
  assert.match(source, /export const dynamic = "force-dynamic";/);
});

test("the command fetches the installer of the current release", async () => {
  const address = ROUTER_INSTALL_COMMAND.match(/https:\/\/\S+/)[0];
  assert.equal(address, "https://kovravpn.com/router/install.sh");
  await withGitHub((url) => redirect(signed(url)), async () => {
    const res = await installer();
    assert.equal(res.status, 302);
    assert.equal(res.headers.get("location"), signed(`${BASE}install.sh`));
  });
});

test("an installer downloaded before still finds the files of its version", async () => {
  const past = [["router-v0.1.0", "install.sh"], ["router-v0.1.0", "SHA256SUMS"], ["router-v0.1.0", "kovra-router_0.1.0-r1_aarch64.ipk"], ["router-v0.1.0", "luci-app-kovra-0.1.0-r1_all.apk"]];
  for (const [release, file] of past) {
    const { asked } = await withGitHub((url) => redirect(signed(url)), async () => {
      const res = await get(release, file);
      assert.equal(res.status, 302, file);
      assert.equal(res.headers.get("location"), `${FILE_HOST}${release}/${file}?sig=x`);
    });
    assert.equal(asked[0].url, `https://github.com/Piska-Kiska/kovravpn/releases/download/${release}/${file}`);
  }
  // A release holds only the files of its own version.
  assert.equal(routerReleaseUrl("router-v0.1.0", `kovra-router_${ROUTER_VERSION}-r1_aarch64.ipk`), null);
  assert.equal(routerReleaseUrl(`router-v${ROUTER_VERSION}`, "kovra-router_0.1.0-r1_aarch64.ipk"), null);
});

test("anything else is not found and leads nowhere", async () => {
  const known = ROUTER_PACKAGES[0].files[0];
  for (const [release, file] of [
    [`router-v${ROUTER_VERSION}`, "../../../evil"],
    [`router-v${ROUTER_VERSION}`, "//evil.example/x"],
    [`router-v${ROUTER_VERSION}`, known.toUpperCase()],
    [`router-v${ROUTER_VERSION}`, "__proto__"],
    [`router-v${ROUTER_VERSION}`, ""],
    ["router-v0.0.1", known],
    ["constructor", known],
    [`v${ROUTER_VERSION}`, known],
    [`v${APP_VERSION}`, known],
    [`router-v${ROUTER_VERSION}`, "SHA256SUMS.txt"],
  ]) {
    assert.equal(routerReleaseUrl(release, file), null, `${release}/${file}`);
    const res = await get(release, file);
    assert.equal(res.status, 404, `${release}/${file}`);
    assert.equal(res.headers.get("location"), null);
  }
});

test("the page names the limits in every language", () => {
  for (const lang of LANGS) {
    const d = ROUTER[lang];
    const text = JSON.stringify(d);
    for (const fact of [/24\.10/, /25\.12/, /ARM64/, /x86-64/, /MIPS/, /Keenetic/, /16 [MМ][BБo]/, /45 /, /ping/i]) assert.match(text, fact, lang);
    assert.ok(d.codeB.includes("{menu}"), lang);
    assert.ok(d.addB.includes(DASH_DICT[lang].dev_router), `${lang}: the page quotes the cabinet's device`);
    for (const sum of ["{m1}", "{m6}", "{m12}"]) assert.ok(d.price.includes(sum), lang);
    // What the router's own page calls them: Russian in ru, English elsewhere.
    const [signIn, turnOn, strict] = lang === "ru" ? ["«Войти»", "«Включить»", "«Строгим режимом»"] : ["Sign in", "Turn on", "Strict mode"];
    assert.ok(d.codeB.includes(signIn), lang);
    assert.ok(d.onB.includes(turnOn), lang);
    assert.ok(text.includes(strict), lang);
    assert.doesNotMatch(text, /—|–/, "short hyphens only");
    assert.doesNotMatch(text, /VPN|обход|блокиров|РКН/i, lang);
    if (lang !== "ru") assert.doesNotMatch(text, /[А-Яа-яЁё]/, lang);
  }
});

test("every language says the same number of things", () => {
  for (const lang of LANGS) {
    assert.deepEqual(Object.keys(ROUTER[lang]), Object.keys(ROUTER.en), lang);
    assert.equal(ROUTER[lang].fit.length, ROUTER.en.fit.length, lang);
    assert.equal(ROUTER[lang].know.length, ROUTER.en.know.length, lang);
  }
});

test("the search result fits its limits", () => {
  assert.ok(ROUTER_META.title.length <= TITLE_MAX, String(ROUTER_META.title.length));
  assert.ok(ROUTER_META.description.length <= DESCRIPTION_MAX, String(ROUTER_META.description.length));
});

test("the sitemap lists the page only while the router plan is on sale", () => {
  const source = readFileSync(new URL("../src/app/sitemap.ts", import.meta.url), "utf8");
  assert.match(source, /features\.routerOnSale\s*\?\s*\[\{ url: `\$\{base\}\/router`/);
});

test("the apps page leads to the router only while its plan is on sale", () => {
  const source = readFileSync(new URL("../src/components/AppsView.tsx", import.meta.url), "utf8");
  assert.match(source, /features\.routerOnSale \? \(\s*<div>\s*<dt>\{d\.routerH\}[\s\S]{0,200}href="\/router"/);
  for (const lang of LANGS) for (const key of ["routerH", "router", "routerLink"]) assert.ok(APPS[lang][key].length > 0, `${lang}.${key}`);
});

test("the router's requirement in the price list leads to the page that explains it", () => {
  const source = readFileSync(new URL("../src/app/HomeView.tsx", import.meta.url), "utf8");
  assert.match(source, /p === t\.plan4_router_need \? <a className="kv-feat-link" href="\/router">\{p\}<\/a> : p/);
});

test("the page says what was tried on x86-64 and what was not", () => {
  for (const lang of LANGS) assert.match(ROUTER[lang].know[0].b, /ARM64[\s\S]+x86-64/, lang);
});

test("the router plan is on sale by the code, and a word in Vercel takes it off", async () => {
  const { httpsUrlOrNull } = await import("../src/lib/features.ts");
  const KEY = "NEXT_PUBLIC_ROUTER_INSTALL_URL";
  const before = process.env[KEY];
  const configWith = async (value) => {
    if (value === undefined) delete process.env[KEY];
    else process.env[KEY] = value;
    const config = await import(`../next.config.ts?switch=${String(value)}`);
    return httpsUrlOrNull(config.default.env[KEY]);
  };
  try {
    assert.equal(await configWith(undefined), "https://kovravpn.com/router");
    assert.equal(await configWith("off"), null);
    assert.equal(await configWith(""), null);
    assert.equal(await configWith("https://example.com/router"), "https://example.com/router");
  } finally {
    if (before === undefined) delete process.env[KEY];
    else process.env[KEY] = before;
  }
});
