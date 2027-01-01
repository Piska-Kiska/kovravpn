// src/lib/dashboard/types.ts
// Shapes of the data the dashboard reads from /api/account and /api/referral.
// Moved verbatim from src/app/dashboard/page.tsx.

export interface Profile {
  uuid: string;
  clientEmail?: string;
  vlessUrl: string;
  createdAt: number;
  deviceType?: string;
  subToken?: string;
  /**
   * From /api/account (lib/device-capacity.ts): "paused" = more devices than
   * running slots and this one is not among the newest. Absent in an older
   * answer: treat as not paused.
   */
  access?: "active" | "paused" | "expired";
  /** End of the slot the device holds (ms); 0 unless active. */
  accessUntil?: number;
}
export interface SubItem { id: string; kind: "plan1" | "plan3" | "router" | "device" | "referral"; slots: number; createdAt: number; expiresAt: number; }
export interface PlanPrice { term: number; total: number; perMonth: number; refMonthly: number; }
export interface Pricing {
  plan1: Record<string, PlanPrice>;
  plan3: Record<string, PlanPrice>;
  /** The router plan; absent while it is not on sale. */
  router?: Record<string, PlanPrice>;
  plan1Slots: number; plan3Slots: number;
  deviceAddonPrice: number; deviceAddonDays: number;
  /** Настроена ли линия lava.top. Пусто у старого ответа — считаем «нет». */
  lavaEnabled?: boolean;
}
/** The router plan's slots and dates: apart from the ordinary ones. */
export interface RouterAccess {
  slots: number;
  hasActive: boolean;
  maxExpiry: number;
  nextExpiry: number;
  daysRemaining: number;
}
/** The slots and dates at the top level are the ordinary devices' ones. */
export interface AccountData {
  plan: string;
  activeSlots: number;
  hasActive: boolean;
  maxExpiry: number;
  nextExpiry: number;
  daysRemaining: number;
  devices: number;
  subs: SubItem[];
  /** Absent in an older answer: no router plan. */
  router?: RouterAccess;
  features?: { happEncrypted?: boolean };
}
export interface ReferralData { code: string; link: string; botLink: string; total: number; rewarded: number; pending: number; }

/** Plans for phones, computers and TVs. */
export type DevicePlanKind = "plan1" | "plan3";
export type PlanKind = DevicePlanKind | "router";
export type Term = 1 | 6 | 12;
