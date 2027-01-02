// tests/router-reach.test.mjs - run: npm test
//
// That search engines and answer engines hear of Kovra for routers: the page
// and its guide are announced, linked and described, and the markup says only
// what the page says.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "./support/load-ts.mjs";

const { routerSchemas } = await import("../src/lib/router-schema.ts");
const { ROUTER } = await import("../src/i18n/router.ts");
const { ROUTER_INSTALL_COMMAND, ROUTER_VERSION } = await import("../src/lib/kovra-router.ts");
const { PLAN_PRICES } = await import("../src/lib/plan-prices.ts");
const { GUIDES, COMPARISON_DISCLOSURE, getGuide } = await import("../src/lib/guides.ts");
const { KEYWORD_LINKS } = await import("../src/lib/seo-keywords.ts");

const SLUG = "vpn-on-openwrt-router";
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("the daily ping names the apps page, and the router page only while its plan is on sale", () => {
  const source = read("src/app/api/indexnow/cron/route.ts");
  assert.match(source, /`\$\{SITE_URL\}\/apps`/);
  assert.match(source, /\.\.\.\(features\.routerOnSale \? \[`\$\{SITE_URL\}\/router`\] : \[\]\)/);
});

test("the footers lead to the router only while its plan is on sale", () => {
  for (const file of ["src/components/EnglishShell.tsx", "src/app/HomeView.tsx"]) {
    const source = read(file);
    assert.match(source, /features\.routerOnSale \? <(?:Link|a) href="\/router">/, file);
    assert.match(source, /href="\/apps"/, file);
  }
});

test("the markup of /router is the page's own words, version and prices", () => {
  const [app, howTo, crumbs] = routerSchemas(true);
  assert.equal(app["@type"], "SoftwareApplication");
  assert.equal(app.softwareVersion, ROUTER_VERSION);
  assert.equal(app.operatingSystem, "OpenWrt 24.10, OpenWrt 25.12");
  assert.equal(app.downloadUrl, ROUTER_INSTALL_COMMAND.match(/https:\/\/\S+/)[0]);
  assert.equal(app.offers.lowPrice, PLAN_PRICES.router[1].total.toFixed(2));
  assert.equal(app.offers.highPrice, PLAN_PRICES.router[12].total.toFixed(2));
  assert.equal(howTo.step.length, 5);
  assert.equal(howTo.step[0].text, ROUTER.en.addB);
  assert.ok(howTo.step[2].text.endsWith(ROUTER_INSTALL_COMMAND));
  assert.ok(!JSON.stringify(howTo).includes("{menu}"), "the place in the menu is filled in");
  assert.equal(crumbs["@type"], "BreadcrumbList");
});

test("the markup names no price and no purchase while the plan is not on sale", () => {
  const [app, howTo] = routerSchemas(false);
  assert.equal("offers" in app, false);
  assert.equal(howTo.step[0].text, ROUTER.en.addOffB);
});

test("the markup claims no rating, no review and no tested model", () => {
  const all = JSON.stringify(routerSchemas(true));
  for (const word of ["aggregateRating", "review", "GL.iNet", "Xiaomi", "Mbit"]) assert.ok(!all.includes(word), word);
});

test("the guide opens with who wrote it and what was not tested", () => {
  const guide = getGuide(SLUG);
  assert.match(guide.notice, /^Disclosure: Kovra publishes this guide/);
  assert.match(guide.notice, /not on a physical router/);
  assert.notEqual(guide.notice, COMPARISON_DISCLOSURE);
  const words = guide.tldr.split(/\s+/).length;
  assert.ok(words >= 40 && words <= 70, `short answer: ${words} words`);
  assert.ok(guide.title.length <= 60 && guide.description.length <= 160);
});

test("the guide says that no named model was tried, and types no price or command by hand", () => {
  const source = read(`src/app/guides/${SLUG}/page.tsx`);
  const text = source.replace(/\s+/g, " ");
  assert.match(text, /We have not tried Kovra on any of them/);
  assert.match(text, /We have not run it on a physical router yet/);
  assert.ok(!/\$\d/.test(source), "prices come from plan-prices");
  assert.ok(!source.includes("wget "), "the command comes from kovra-router");
  assert.match(source, /href="\/router"/);
});

test("other pages lead to the guide", () => {
  assert.ok(KEYWORD_LINKS.some((k) => k.slug === SLUG));
  assert.ok(read("src/app/guides/wireguard-vs-openvpn-vs-vless/page.tsx").includes(`/guides/${SLUG}`));
});

test("the repository's README says what the page says, with no price typed by hand", () => {
  const readme = read("README.md");
  assert.ok(readme.includes(ROUTER_INSTALL_COMMAND));
  for (const fact of ["24.10 or newer", "About 16 MB", "not on a physical router yet", "Keenetic"]) assert.ok(readme.includes(fact), fact);
  assert.ok(!/\$\d/.test(readme));
});

test("llms.txt lists every guide and answers about the router with the page's facts", () => {
  const llms = read("public/llms.txt");
  for (const { slug } of GUIDES) assert.ok(llms.includes(`https://kovravpn.com/guides/${slug})`), `llms.txt lacks ${slug}`);
  assert.ok(llms.includes(ROUTER_INSTALL_COMMAND));
  for (const fact of ["24.10 or newer", "about 16 MB", "After 45 seconds", "not on a physical router yet", "Keenetic"]) assert.ok(llms.includes(fact), fact);
});
