// src/lib/plan-offer.ts
//
// Which plans may be BOUGHT now. What a plan is, and what a paid order is
// granted by, is subscriptions.ts resolvePlan(): a webhook grants an order
// that was paid whatever is on sale by then, so it must never ask here.
//
// The router plan goes on sale together with the router package: one switch,
// features.routerInstallUrl. Before that nobody could use what they paid for.

import { features } from "./features";
import { isRouterAppUa } from "./own-app";
import { resolvePlan, type PlanKind, type PlanResolved } from "./subscriptions";

/** Whether the router plan is on sale: only once there is somewhere to install the package from. */
export function routerPlansOffered(): boolean {
  return features.routerInstallUrl !== null;
}

/** Whether this plan may be bought now. */
export function planOffered(kind: PlanKind): boolean {
  return kind !== "router" || routerPlansOffered();
}

/** resolvePlan() for a purchase about to be made: null for an unknown plan and for one not on sale. */
export function resolveOfferedPlan(kind: string, term: number): PlanResolved | null {
  const plan = resolvePlan(kind, term);
  return plan !== null && planOffered(plan.kind) ? plan : null;
}

/**
 * Whether the asker is our router package, which may use only the link of a
 * router device (lib/sub-access.ts). Asked from the day the router plan is on
 * sale: until then an ordinary device is the only kind a router could have.
 */
export function needsRouterSlot(ua: string | null | undefined): boolean {
  return routerPlansOffered() && isRouterAppUa(ua);
}
