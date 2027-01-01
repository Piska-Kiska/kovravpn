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

/**
 * Whether the chooser opens on the router plan: it is on sale and is the only
 * plan this account has had, as far as the cabinet can see. The server lists
 * running subscriptions only, so a device or a router card is what is left of
 * an ended plan. A default only: a picked plan is never replaced by it.
 */
export function startsOnRouter(account: AccountData | null, profiles: readonly Profile[], routerOffered: boolean): boolean {
  if (!account || !routerOffered) return false;
  if (account.subs.some((s) => s.kind === "plan1" || s.kind === "plan3")) return false;
  if (profiles.some((p) => !isRouterProfile(p))) return false;
  return (account.router?.maxExpiry ?? 0) > 0 || profiles.length > 0;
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

export interface AddRoom {
  /** Slots the "add a device" tile can fill. */
  free: number;
  /** The only free slot is a router's: the tile has to say so. */
  routerOnly: boolean;
}

/**
 * Whether the picker shows a router: with its plan on sale, or with a running
 * router plan. With neither it would lead to a plan for other devices.
 */
export function routerPickable(routersOn: boolean, routerOffered: boolean, router: SlotRoom): boolean {
  return routersOn && (routerOffered || router.slots > 0);
}

/**
 * Whether to say that the router plan is not on sale: to a person who has one,
 * or whose router is still in the cabinet (the server names no date of a plan
 * that has ended), where only plans for other devices are left to renew.
 */
export function routerSaleStopped(account: AccountData | null, profiles: readonly Profile[], routerOffered: boolean): boolean {
  return !routerOffered && ((account?.router?.maxExpiry ?? 0) > 0 || profiles.some(isRouterProfile));
}

/** A router slot counts only while the router can be picked. */
export function addRoom(device: SlotRoom, router: SlotRoom, routerPickable: boolean): AddRoom {
  const routerFree = routerPickable ? router.free : 0;
  return { free: device.free + routerFree, routerOnly: device.free === 0 && routerFree > 0 };
}

/**
 * Whether the "no free slot" panel takes the last cell of the two-column
 * device grid: when what stands before it is odd. Beside the add tile,
 * full-width setup steps after the last card start the count over.
 */
export function noSlotFillsCell(cards: number, addTile: boolean, stepsAfterLast: boolean): boolean {
  const before = addTile ? (stepsAfterLast ? 1 : cards + 1) : cards;
  return before % 2 === 1;
}
