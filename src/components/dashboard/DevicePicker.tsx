// src/components/dashboard/DevicePicker.tsx
// "Which device are you setting up?" — five platform tiles, and a router where
// it can be picked (lib/dashboard/plans.ts routerPickable). The visitor's own
// platform, the likeliest pick, comes first and carries a "This device" badge
// in a third grid row that every tile reserves (an empty span stands in on the
// others), so icons and names line up; the router's tile says "OpenWrt" there,
// the one system it works on, or "Own plan" while no router plan has room for
// it (the tile then leads to that plan), and is disabled with a note once the
// running plan's router is set up. The clicked tile shows a spinner while the
// device is created.
"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Icon, cx } from "@/components/cabinet";
import type { DashDict } from "@/lib/dash-i18n";
import { DEVICE_DEFS, detectPlatform, pickerOrder, type AppDeviceId, type DeviceId } from "@/lib/dashboard/devices";

export interface DevicePickerProps {
  t: DashDict;
  /** Device being created, or null. */
  pending: DeviceId | null;
  /** The router is one of the choices. */
  withRouter: boolean;
  /** A running router plan has room for a router. */
  routerRoom: boolean;
  /** A router plan runs and its router is set up: buying again adds no router. */
  routerTaken: boolean;
  onPick(id: DeviceId): void;
  onCancel(): void;
}

export function DevicePicker({ t, pending, withRouter, routerRoom, routerTaken, onPick, onCancel }: DevicePickerProps) {
  const [platform] = useState<AppDeviceId | null>(() => (typeof navigator === "undefined" ? null : detectPlatform(navigator.userAgent)));
  const titleRef = useRef<HTMLHeadingElement>(null);
  const order = pickerOrder(platform, withRouter);

  // Opening the picker moves focus to its question.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
    titleRef.current?.scrollIntoView({ block: "nearest" });
  }, []);

  return (
    <section className="kc-panel kc-picker kc-enter" aria-labelledby="kc-picker-title" aria-busy={pending !== null || undefined}>
      <h3 id="kc-picker-title" ref={titleRef} tabIndex={-1} className="kc-h3">
        {t.picker_title}
      </h3>
      <div className={cx("kc-picker-grid", order.length === 6 && "kc-picker-grid--six")}>
        {order.map((id) => {
          const d = DEVICE_DEFS[id];
          const busy = pending === id;
          const taken = id === "router" && routerTaken;
          return (
            <button
              key={id}
              type="button"
              className={cx("kc-tile", "kc-picker-tile", busy && "is-selected")}
              disabled={pending !== null || taken}
              aria-busy={busy || undefined}
              onClick={() => onPick(id)}
            >
              {busy ? <span className="kc-spin kc-picker-spin" aria-hidden="true" /> : <Icon as={d.icon} size={24} />}
              <span>{t[d.nameKey]}</span>
              {taken ? (
                <span className="kc-picker-note">{t.router_taken}</span>
              ) : platform === id ? (
                <span className="kc-badge kc-picker-badge">{t.this_device}</span>
              ) : id === "router" ? (
                <span className="kc-picker-note">{routerRoom ? "OpenWrt" : t.router_own_plan}</span>
              ) : (
                <span aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>
      <div className="kc-picker-foot">
        <Button variant="quiet" size="sm" onClick={onCancel} disabled={pending !== null}>
          {t.cancel}
        </Button>
        {pending ? (
          <span className="kc-status" role="status">
            {t.creating}
          </span>
        ) : null}
      </div>
    </section>
  );
}
