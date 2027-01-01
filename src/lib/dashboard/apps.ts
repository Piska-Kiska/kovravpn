// src/lib/dashboard/apps.ts
// The apps the dashboard offers: our own (builds: lib/kovra-app.ts) and the
// two other clients that take a Kovra link.
// V2RayTun is no longer offered anywhere in the cabinet.
import type { DashDict } from "@/lib/dash-i18n";
import { APP_BUILDS, type AppBuildId, type AppSystem } from "../kovra-app";
import type { AppDeviceId } from "./devices";

/** Happ: the client for the systems our own app is not out on (adds the /p/ link in one tap). */
export const HAPP_LINKS = {
  apple: "https://apps.apple.com/us/app/happ-proxy-utility/id6504287215",
  android: "https://play.google.com/store/apps/details?id=com.happproxy",
  windows: "https://github.com/Happ-proxy/happ-desktop/releases/latest/download/setup-Happ.x64.exe",
  all: "https://www.happ.su/main",
} as const;

/**
 * INCY: the alternative client, and the one on the Russian App Store.
 * The App Store id answers in the US, Russian and German stores (iTunes
 * lookup, 30.09.2026) and is the one ProxysVPN links. The GitHub releases
 * path is still unchecked against the live repository.
 */
export const INCY_LINKS = {
  apple: "https://apps.apple.com/app/id6756943388",
  other: "https://github.com/INCY-DEV/incy-platforms/releases/latest",
  all: "https://github.com/INCY-DEV/incy-platforms",
} as const;

/**
 * V2RayTun where it still ships: Google Play and the developer's Windows
 * installer. Only the legacy bot offers it. Its App Store app (id6476628951)
 * is gone in every store checked (404, empty iTunes lookup), so Apple
 * devices get INCY instead (KP-12).
 */
export const V2RAYTUN_LINKS = {
  android: "https://play.google.com/store/apps/details?id=com.v2raytun.android",
  windows: "https://storage.v2raytun.com/v2RayTun_Setup.exe",
} as const;

export interface AppRow {
  key: string;
  labelKey: keyof Pick<
    DashDict,
    | "dl_apple"
    | "dl_android_tv"
    | "dl_windows"
    | "dl_incy_other"
    | "dl_iphone"
    | "dl_mac_arm"
    | "dl_mac_intel"
    | "dl_win_x64"
    | "dl_win_arm"
    | "dl_linux_deb"
    | "dl_linux_appimage"
  >;
  href: string;
  /** Platforms this row serves; the user's platform row is listed first. */
  platforms: readonly AppDeviceId[];
  /** Direct installer download rather than a store page. */
  download?: boolean;
}

const KOVRA_LABELS: Readonly<Record<AppBuildId, AppRow["labelKey"]>> = {
  iphone: "dl_iphone",
  "mac-arm": "dl_mac_arm",
  "mac-intel": "dl_mac_intel",
  "win-x64": "dl_win_x64",
  "win-arm": "dl_win_arm",
  "linux-deb": "dl_linux_deb",
  "linux-appimage": "dl_linux_appimage",
};

/** The device type a build is for; the cabinet has no Linux device of its own. */
const KOVRA_DEVICES: Readonly<Record<AppSystem, readonly AppDeviceId[]>> = {
  iphone: ["iphone"],
  mac: ["mac"],
  windows: ["windows"],
  linux: [],
  android: ["android"],
};

/** Our own app, a row per build that is out. */
export const KOVRA_ROWS: readonly AppRow[] = APP_BUILDS.map((b) => ({
  key: `kovra-${b.id}`,
  labelKey: KOVRA_LABELS[b.id],
  href: b.href,
  platforms: KOVRA_DEVICES[b.system],
  download: b.file !== null,
}));

/** Our app is out for this device type, or the type is not known. O(n). */
export function kovraFirst(platform: AppDeviceId | null): boolean {
  return platform === null || KOVRA_ROWS.some((r) => r.platforms.includes(platform));
}

export const HAPP_ROWS: readonly AppRow[] = [
  { key: "happ-apple", labelKey: "dl_apple", href: HAPP_LINKS.apple, platforms: ["iphone", "mac"] },
  { key: "happ-android", labelKey: "dl_android_tv", href: HAPP_LINKS.android, platforms: ["android", "tv"] },
  { key: "happ-windows", labelKey: "dl_windows", href: HAPP_LINKS.windows, platforms: ["windows"], download: true },
];

export const INCY_ROWS: readonly AppRow[] = [
  { key: "incy-apple", labelKey: "dl_apple", href: INCY_LINKS.apple, platforms: ["iphone", "mac"] },
  { key: "incy-other", labelKey: "dl_incy_other", href: INCY_LINKS.other, platforms: ["android", "windows", "tv"] },
];

/** Rows with the one serving `platform` moved to the front (stable otherwise). */
export function rowsFor(rows: readonly AppRow[], platform: AppDeviceId | null): AppRow[] {
  if (!platform) return [...rows];
  const first = rows.filter((r) => r.platforms.includes(platform));
  return [...first, ...rows.filter((r) => !r.platforms.includes(platform))];
}

/** Happ link for a device type (setup step 1). */
export function happLinkFor(device: AppDeviceId): string {
  switch (device) {
    case "iphone":
    case "mac":
      return HAPP_LINKS.apple;
    case "windows":
      return HAPP_LINKS.windows;
    case "android":
    case "tv":
      return HAPP_LINKS.android;
  }
}

/** INCY link for a device type (setup step 1). */
export function incyLinkFor(device: AppDeviceId): string {
  return device === "iphone" || device === "mac" ? INCY_LINKS.apple : INCY_LINKS.other;
}
