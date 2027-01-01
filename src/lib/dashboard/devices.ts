// src/lib/dashboard/devices.ts
// Device types the user can set up, with their name and icon.
import { Laptop, Monitor, Router, Smartphone, Tv, type LucideIcon } from "lucide-react";
import type { DashDict } from "@/lib/dash-i18n";

/** Devices that import the link into an app (lib/dashboard/apps.ts). */
export type AppDeviceId = "android" | "iphone" | "mac" | "windows" | "tv";

/** Every device type. A router takes no link: Kovra on it signs in with a code. */
export type DeviceId = AppDeviceId | "router";

export interface DeviceDef {
  nameKey: keyof Pick<DashDict, "dev_android" | "dev_iphone" | "dev_mac" | "dev_windows" | "dev_tv" | "dev_router">;
  icon: LucideIcon;
}

export const DEVICE_DEFS: Readonly<Record<DeviceId, DeviceDef>> = {
  android: { nameKey: "dev_android", icon: Smartphone },
  iphone: { nameKey: "dev_iphone", icon: Smartphone },
  mac: { nameKey: "dev_mac", icon: Laptop },
  windows: { nameKey: "dev_windows", icon: Monitor },
  tv: { nameKey: "dev_tv", icon: Tv },
  router: { nameKey: "dev_router", icon: Router },
};

const APP_DEVICE_ORDER: readonly AppDeviceId[] = ["android", "iphone", "mac", "windows", "tv"];

/**
 * The picker's tiles: the visitor's own platform first, then the others, and
 * the router last, only where it can be picked (plans.ts routerPickable).
 */
export function pickerOrder(platform: AppDeviceId | null, withRouter: boolean): readonly DeviceId[] {
  const apps: readonly DeviceId[] = platform ? [platform, ...APP_DEVICE_ORDER.filter((d) => d !== platform)] : APP_DEVICE_ORDER;
  return withRouter ? [...apps, "router"] : apps;
}

export function isDeviceId(v: unknown): v is DeviceId {
  return typeof v === "string" && Object.prototype.hasOwnProperty.call(DEVICE_DEFS, v);
}

/**
 * Best guess of the platform from a user-agent string, or null.
 * Order matters: iPhone user agents contain "like Mac OS X", and Android TV
 * user agents contain "Android".
 */
export function detectPlatform(ua: string): AppDeviceId | null {
  if (!ua) return null;
  if (/iPhone|iPad|iPod/i.test(ua)) return "iphone";
  if (/Android/i.test(ua)) return /\bTV\b|AFT[A-Z]|BRAVIA|GoogleTV|SmartTV|Android TV/i.test(ua) ? "tv" : "android";
  if (/SmartTV|SMART-TV|Tizen|Web0S|webOS|HbbTV|NetCast|AppleTV/i.test(ua)) return "tv";
  if (/Windows NT|Win64|Windows/i.test(ua)) return "windows";
  if (/Macintosh|Mac OS X/i.test(ua)) return "mac";
  return null;
}
