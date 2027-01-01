// src/lib/purchase-receipt.ts
//
// What a paid order bought and what the account has after it, for the
// receipts the payment webhooks send. Routers and ordinary devices have slots
// of their own (device-capacity.ts), so a receipt counts the pool the order
// belongs to: a router plan must not answer with the phones' end date.
//
// Pure.

import { PLAN_LABELS } from "./plan-prices";
import { DEVICE_ADDON_DAYS, summarizePool, type ParsedOrder, type Subscription } from "./subscriptions";

/** "3 devices · 6 mo", "Router · 1 mo", "+1 device · 30 days". */
export function orderSummary(order: ParsedOrder): string {
  return order.type === "plan" ? `${PLAN_LABELS[order.kind]} · ${order.term} mo` : `+1 device · ${DEVICE_ADDON_DAYS} days`;
}

export interface PurchaseReceipt {
  /** Running slots of the pool the order belongs to. */
  readonly slots: number;
  /** When the last of them ends, unix ms; 0 when none runs. */
  readonly untilMs: number;
  /** The line of the message: "📱 Active devices: <b>3</b>". */
  readonly slotsLine: string;
}

export function purchaseReceipt(order: ParsedOrder, subs: Subscription[], now: number = Date.now()): PurchaseReceipt {
  const router = order.type === "plan" && order.kind === "router";
  const s = summarizePool(subs, router ? "router" : "device", now);
  return {
    slots: s.activeSlots,
    untilMs: s.maxExpiry,
    slotsLine: router ? `📶 Active routers: <b>${s.activeSlots}</b>` : `📱 Active devices: <b>${s.activeSlots}</b>`,
  };
}
