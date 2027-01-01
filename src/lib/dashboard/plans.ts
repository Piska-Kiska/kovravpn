// src/lib/dashboard/plans.ts
// Which plan the cabinet talks about, and how many slots are taken.
//
// Ordinary devices (phones, computers, TVs) and routers live on plans of their
// own (lib/device-capacity.ts on the server): a router never takes an ordinary
// slot and a phone never takes a router's. While an ordinary plan runs only
// that tier can be bought again (it renews); the router plan stands beside it.

import type { AccountData, DevicePlanKind, PlanKind, PlanPrice, Pricing, Profile, RouterAccess, SubItem } from "./types";

export const NO_ROUTER_ACCESS: RouterAccess = { slots: 0, hasActive: false, maxExpiry: 0, nextExpiry: 0, daysRemaining: 0 };

/** The ordinary plan that runs now, or null. */
export function activeDevicePlan(subs: readonly SubItem[], now: number): DevicePlanKind | null {
  const runs = (kind: DevicePlanKind) => subs.some((s) => s.kind === kind && s.expiresAt > now);
  return runs("plan3") ? "plan3" : runs("plan1") ? "plan1" : null;
}

/** The plans the chooser offers, in its order; a single one needs no chooser. */
export function offeredKinds(active: DevicePlanKind | null, routerOffered: boolean): PlanKind[] {
  const ordinary: PlanKind[] = active ? [active] : ["plan3", "plan1"];
  return routerOffered ? [...ordinary, "router"] : ordinary;
}

/** The plan an order is for: the picked one, unless it is not on offer. */
export function effectiveKind(picked: PlanKind, active: DevicePlanKind | null, routerOffered: boolean): PlanKind {
  const offered = offeredKinds(active, routerOffered);
  return offered.includes(picked) ? picked : offered[0];
}

/** Prices of a plan by term; empty for a router plan that is not on sale. */
export function pricesOf(pricing: Pricing, kind: PlanKind): Record<string, PlanPrice> {
  return kind === "router" ? (pricing.router ?? {}) : pricing[kind];
}

export function isRouterProfile(p: Pick<Profile, "deviceType"> | undefined): boolean {
  return p?.deviceType === "router";
}

export interface SlotRoom {
  /** Devices that take a slot of this kind. */
  used: number;
  slots: number;
  free: number;
}

function room(used: number, slots: number): SlotRoom {
  return { used, slots, free: Math.max(0, slots - used) };
}

/** Taken and free slots, ordinary and router ones apart. */
export function slotRooms(account: AccountData | null, profiles: readonly Profile[]): { device: SlotRoom; router: SlotRoom } {
  const routers = profiles.filter(isRouterProfile).length;
  return {
    device: room(profiles.length - routers, account?.activeSlots ?? 0),
    router: room(routers, account?.router?.slots ?? 0),
  };
}
