import type { NextConfig } from "next";

/**
 * Who may show the site inside a frame (audit 15.10.2026, item 5). Until now
 * anyone could: the sign-in, the cabinet and its payment buttons could be laid
 * under a decoy page and clicked through it. Allowed:
 *
 * - the site itself;
 * - Telegram: the Mini App (`/tg`) runs in a frame of web.telegram.org, and
 *   what it opens in the same frame must load there too. Inside a frame of
 *   Telegram our cookie is a third party's and is not sent, and Telegram
 *   draws nothing over a Mini App, so this opens no clickjacking.
 *
 * CSP only, without X-Frame-Options: it cannot name more than one origin, and
 * a browser that honoured it over this list would break the Mini App in
 * Telegram Web. Every browser in use reads frame-ancestors.
 */
const FRAME_ANCESTORS_CSP = "frame-ancestors 'self' https://web.telegram.org https://*.telegram.org";

/**
 * The switch of everything about routers (src/lib/features.ts): the address of
 * the page people install Kovra on a router from. It is on here, in the code,
 * because a router plan that was sold must not stop working when a variable is
 * lost. NEXT_PUBLIC_ROUTER_INSTALL_URL in Vercel still wins, and a value that is
 * not an https address switches routers off at the next deploy, for those who
 * have paid too: they could no longer add their router. To stop only the sale
 * set NEXT_PUBLIC_ROUTER_SALE=off instead.
 */
const ROUTER_INSTALL_URL = process.env.NEXT_PUBLIC_ROUTER_INSTALL_URL ?? "https://kovravpn.com/router";

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_ROUTER_INSTALL_URL: ROUTER_INSTALL_URL },
  async headers() {
    return [
      {
        // Every page: no framing by strangers, no type sniffing, and only the
        // origin in the referrer to other sites (the /add/<token> address
        // carries a subscription token).
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: FRAME_ANCESTORS_CSP },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
