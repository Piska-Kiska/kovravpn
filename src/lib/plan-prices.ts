// src/lib/plan-prices.ts
//
// Plan prices (USD), without I/O, so the landing pages, their metadata and
// the tests read the very numbers the server charges. subscriptions.ts
// re-exports them; it stays the module that stores and applies plans.
//
// Every plan is a one-time payment for its whole term. Nothing renews by
// itself: a new term is a new purchase at the same price.

/** Plans for phones, computers and TVs: the two tiers of the landing page. */
export type DevicePlanKind = "plan1" | "plan3";
/** Everything sold by the term. "router" is a plan of its own: one router, no ordinary device. */
export type PlanKind = DevicePlanKind | "router";
export type Term = 1 | 6 | 12;

export interface PlanPrice {
  term: Term;
  total: number; // USD charged once
  perMonth: number; // USD/mo (display)
  refMonthly: number; // the 1-month price, for "vs paying monthly"
}

export const PLAN_SLOTS: Record<PlanKind, number> = {
  plan1: 1,
  plan3: 3,
  router: 1,
};

/** What a plan is called in invoices and receipts, which are in English. */
export const PLAN_LABELS: Record<PlanKind, string> = {
  plan1: "1 device",
  plan3: "3 devices",
  router: "Router",
};

/** A router costs this many times the one-device plan: a whole home connects through it. */
export const ROUTER_PRICE_FACTOR = 3;

// plan1 = 1 device. Base $5/mo. 6mo -25%, 12mo -45% (mirrors plan3 discount curve).
// plan3 = 3 devices. 1mo 11.99, 6mo 8.99/mo, 12mo 6.59/mo.
const DEVICE_PLAN_PRICES: Record<DevicePlanKind, Record<Term, PlanPrice>> = {
  plan1: {
    1: { term: 1, total: 5.0, perMonth: 5.0, refMonthly: 5.0 },
    6: { term: 6, total: 22.5, perMonth: 3.75, refMonthly: 5.0 },
    12: { term: 12, total: 33.0, perMonth: 2.75, refMonthly: 5.0 },
  },
  plan3: {
    1: { term: 1, total: 11.99, perMonth: 11.99, refMonthly: 11.99 },
    6: { term: 6, total: 53.94, perMonth: 8.99, refMonthly: 11.99 },
    12: { term: 12, total: 79.08, perMonth: 6.59, refMonthly: 11.99 },
  },
};

/** An amount times the router factor, in whole cents (22.50 → 67.50). */
function routerAmount(amount: number): number {
  return Math.round(amount * 100 * ROUTER_PRICE_FACTOR) / 100;
}

/** The router's price of a term, worked out from the one-device plan so the two never drift apart. */
function routerPrice(term: Term): PlanPrice {
  const one = DEVICE_PLAN_PRICES.plan1[term];
  return {
    term,
    total: routerAmount(one.total),
    perMonth: routerAmount(one.perMonth),
    refMonthly: routerAmount(one.refMonthly),
  };
}

// router = 1 router: three times plan1 (15.00, 67.50, 99.00).
export const PLAN_PRICES: Record<PlanKind, Record<Term, PlanPrice>> = {
  ...DEVICE_PLAN_PRICES,
  router: { 1: routerPrice(1), 6: routerPrice(6), 12: routerPrice(12) },
};

export const TERMS: readonly Term[] = [1, 6, 12];

export const DEVICE_ADDON_PRICE = 5.0; // USD, 30 days, 1 slot
export const DEVICE_ADDON_DAYS = 30;
export const MAX_SLOTS = 100; // hard ceiling on total active slots

/** Refund window in days (Terms §5): only when the service failed through our fault. */
export const REFUND_WINDOW_DAYS = 14;

/** "$5", "$22.50", "$79.08": whole dollars without cents, otherwise two decimals. */
export function usd(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) throw new RangeError(`not a price: ${amount}`);
  const cents = Math.round(amount * 100);
  return cents % 100 === 0 ? `$${cents / 100}` : `$${(cents / 100).toFixed(2)}`;
}

/** "$5.00" style, for price tags that sit in a column. */
export function usd2(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) throw new RangeError(`not a price: ${amount}`);
  return `$${(Math.round(amount * 100) / 100).toFixed(2)}`;
}

/** Percent saved against paying the 1-month price for every month of the term. */
export function discountPercent(kind: PlanKind, term: Term): number {
  const p = PLAN_PRICES[kind][term];
  const monthly = p.refMonthly * term;
  return Math.round((1 - p.total / monthly) * 100);
}

/** The lowest per-month price of any plan (the annual one-device plan). */
export function lowestPerMonth(): number {
  let min = Infinity;
  for (const kind of Object.keys(PLAN_PRICES) as PlanKind[]) {
    for (const term of TERMS) min = Math.min(min, PLAN_PRICES[kind][term].perMonth);
  }
  return min;
}

/** One term of a plan as the pricing table prints it. */
export interface PlanTermRow {
  term: Term;
  /** "$6.59": the price per month of the term. */
  perMonth: string;
  /** "$79.08": charged once for the whole term. */
  total: string;
  /** "$143.88": the same term bought month by month; null for the 1-month term. */
  vsMonthly: string | null;
  /** Percent saved against paying month by month. */
  discount: number;
}

/** The rows of a plan's pricing table, shortest term first. O(terms). */
export function planRows(kind: PlanKind): PlanTermRow[] {
  return TERMS.map((term) => {
    const p = PLAN_PRICES[kind][term];
    return {
      term,
      perMonth: usd2(p.perMonth),
      total: usd2(p.total),
      vsMonthly: term === 1 ? null : usd2(p.refMonthly * term),
      discount: discountPercent(kind, term),
    };
  });
}
