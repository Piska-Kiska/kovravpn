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

export const features = {
  /** Enot.io crypto invoices (BTC/ETH/USDT/LTC/TRX). Hidden in beta. */
  enotCryptoEnabled: process.env.NEXT_PUBLIC_ENOT_CRYPTO_ENABLED === "true",
  /**
   * The page people install Kovra on an OpenWrt router from. It is also the
   * switch of the "Router" choice in the cabinet: null (the variable is not an
   * https address) means the choice is not offered, so it can never be on with
   * nowhere to get the package. next.config.ts sets it when Vercel does not.
   */
  routerInstallUrl: httpsUrlOrNull(process.env.NEXT_PUBLIC_ROUTER_INSTALL_URL),
} as const;
