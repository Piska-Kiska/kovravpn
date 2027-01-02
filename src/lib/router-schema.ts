// src/lib/router-schema.ts
//
// What search engines and answer engines read on /router: what the program is,
// how it is installed, where the page stands. Built from the page's own English
// text and commands, so the markup cannot say what the page does not.

import { ROUTER, ROUTER_MENU } from "../i18n/router";
import { ROUTER_INSTALL_COMMAND, ROUTER_PACKAGES, ROUTER_VERSION } from "./kovra-router";
import { PLAN_PRICES, TERMS } from "./plan-prices";
import { ROUTER_META } from "./site-meta";
import { buildBreadcrumbSchema, buildHowToSchema, buildSoftwareSchema } from "./structured-data";

const SITE = "https://kovravpn.com";
const PAGE = `${SITE}/router`;

/** `onSale`: features.routerOnSale. No price is named while the plan is not sold. */
export function routerSchemas(onSale: boolean): readonly object[] {
  const d = ROUTER.en;
  return [
    buildSoftwareSchema({
      name: "Kovra for routers",
      description: ROUTER_META.description,
      url: PAGE,
      downloadUrl: `${PAGE}/install.sh`,
      version: ROUTER_VERSION,
      operatingSystem: ROUTER_PACKAGES.map((p) => `OpenWrt ${p.system}`).join(", "),
      processor: "ARM64 (aarch64) or x86-64",
      storage: "16 MB",
      image: `${SITE}/apps/router-page-en.webp`,
      prices: onSale ? TERMS.map((term) => PLAN_PRICES.router[term].total) : [],
    }),
    buildHowToSchema({
      name: "Install Kovra on an OpenWrt router",
      description: d.intro,
      url: `${PAGE}#install`,
      steps: [
        { name: d.addT, text: onSale ? d.addB : d.addOffB },
        { name: d.sshT, text: d.sshB },
        { name: d.runT, text: `${d.runB} ${ROUTER_INSTALL_COMMAND}` },
        { name: d.codeT, text: d.codeB.replace("{menu}", ROUTER_MENU) },
        { name: d.onT, text: d.onB },
      ],
    }),
    buildBreadcrumbSchema([
      { name: "Home", url: `${SITE}/` },
      { name: d.title, url: PAGE },
    ]),
  ];
}
