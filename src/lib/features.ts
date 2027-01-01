// src/lib/features.ts
// Centralized feature flags. Used on client and server.
// To re-enable Enot crypto: set NEXT_PUBLIC_ENOT_CRYPTO_ENABLED=true in Vercel and redeploy.
//
// IMPORTANT: when adding new flags, prefix with NEXT_PUBLIC_ for client-side access.
// Without this prefix, process.env.X is undefined in the browser bundle.

/** `raw` as an https address without credentials, or null for anything else (an empty or mistyped variable). */
export function httpsUrlOrNull(raw: string | undefined): string | null {
  const value = (raw ?? "").trim();
  if (value === "") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.username === "" && url.password === "" ? url.href : null;
  } catch {
    return null;
  }
}

/**
 * A switch that is on unless it is turned off: on when the variable is not set
 * or says "on" or "true", off at any other word, so that a mistyped "off"
 * stops what it was meant to stop.
 */
export function onUnlessOff(raw: string | undefined): boolean {
  return ["", "on", "true"].includes((raw ?? "").trim().toLowerCase());
}

/** The page people install Kovra on a router from, or null: routers are switched off altogether. */
const routerInstallUrl = httpsUrlOrNull(process.env.NEXT_PUBLIC_ROUTER_INSTALL_URL);

export const features = {
  /** Enot.io crypto invoices (BTC/ETH/USDT/LTC/TRX). Hidden in beta. */
  enotCryptoEnabled: process.env.NEXT_PUBLIC_ENOT_CRYPTO_ENABLED === "true",
  /**
   * The page people install Kovra on an OpenWrt router from. It is also the
   * switch of everything about routers: null (the variable is not an https
   * address) means a router can be neither bought nor added, so it can never be
   * on with nowhere to get the package. next.config.ts sets it when Vercel does
   * not. Once a router plan was sold it must stay on: who paid adds the router
   * by it. To stop only the sale there is NEXT_PUBLIC_ROUTER_SALE.
   */
  routerInstallUrl,
  /**
   * Whether the router plan is on sale. NEXT_PUBLIC_ROUTER_SALE=off in Vercel
   * and a new deploy stop new orders and renewals; routers that are paid for
   * are added and work as before.
   */
  routerOnSale: routerInstallUrl !== null && onUnlessOff(process.env.NEXT_PUBLIC_ROUTER_SALE),
} as const;
