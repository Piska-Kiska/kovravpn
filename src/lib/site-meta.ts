// src/lib/site-meta.ts
//
// Titles and descriptions of the landing pages. One module, so a test can
// hold every one of them to the search-result limits (title at most 60
// characters, description at most 160) and so the price in a description is
// the one the server charges: it is computed here, never typed.
//
// Plain data with no I/O: the layout and the pages import it.

import type { Metadata } from "next";
import { ogImageUrl } from "./og-url";
import { PLAN_PRICES, usd } from "./plan-prices";

/** The cheapest way in: one device for one month, "$5". */
const FROM_PRICE = usd(PLAN_PRICES.plan1[1].perMonth);

export interface PageMeta {
  title: string;
  description: string;
}

export const HOME_META: PageMeta = {
  title: "Kovra VPN: VLESS Reality · Telegram signup · Crypto & Cards",
  description: `VPN on VLESS + REALITY: to the network it looks like a visit to an ordinary website. Sign up with Telegram, pay in USDT or by card. From ${FROM_PRICE}/mo.`,
};

export const VLESS_META: PageMeta = {
  title: "VLESS Reality VPN subscription for Happ & INCY | Kovra",
  description: `A managed VLESS + REALITY subscription for Happ and INCY: one link per device, new locations arrive on their own. ${FROM_PRICE}/month, USDT or card.`,
};

export const CRYPTO_META: PageMeta = {
  title: "VPN with USDT payment, no email signup | Kovra",
  description: `Pay for a VPN in USDT, BTC or other coins and sign up with Telegram - no email, no phone. VLESS + REALITY, from ${FROM_PRICE}/month.`,
};

export const APPS_META: PageMeta = {
  title: "Kovra app for iPhone, Mac, Windows and Linux | Kovra",
  description: "Download the Kovra app for iPhone, iPad, Mac, Windows and Linux. Sign in with a short code from your account, no link to copy.",
};

export const ROUTER_META: PageMeta = {
  title: "VPN for OpenWrt routers: VLESS Reality | Kovra",
  description: "A VLESS + REALITY VPN for OpenWrt: one command installs it and the whole home network goes through it. OpenWrt 24.10 or newer, ARM64 or x86-64.",
};

/** What a search result shows before it cuts the line. */
export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 160;

/** The English landing pages: the sitemap and the IndexNow ping list them from here. */
export const LANDING_PAGES: readonly { path: string; meta: PageMeta }[] = [
  { path: "/vless", meta: VLESS_META },
  { path: "/crypto", meta: CRYPTO_META },
];

/**
 * Next.js metadata of a landing page. The title is absolute: the layout's
 * template would append " | Kovra" to a title that already ends in
 * "| Kovra". `path` is the canonical path, resolved against metadataBase.
 */
export function landingMetadata(meta: PageMeta, path: string, ogTitle: string): Metadata {
  const image = { url: ogImageUrl(ogTitle, "Kovra"), width: 1200, height: 630, alt: meta.title };
  return {
    title: { absolute: meta.title },
    description: meta.description,
    alternates: { canonical: path },
    openGraph: { type: "website", title: meta.title, description: meta.description, url: path, images: [image] },
    twitter: { card: "summary_large_image", title: meta.title, description: meta.description, images: [image.url] },
  };
}
