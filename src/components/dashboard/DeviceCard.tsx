// src/components/dashboard/DeviceCard.tsx
// One device: platform icon, name, added date, a "more" menu (code for the
// Kovra app, TV scanner, reset binding, delete), its subscription link, Open in Happ and QR code in
// one row, and the per-device result notices. While no plan runs the card
// says the device works again after a renewal, and offers no "Open in Happ";
// a device paused for want of a slot says how to turn it back on. A router
// takes no link: its card offers the sign-in code instead of the link, the QR
// code and the TV scanner.
"use client";

import { useRef } from "react";
import { ArrowUpRight, Ellipsis, KeyRound, MonitorSmartphone, RotateCcw, ScanLine, Trash2 } from "lucide-react";
import { QrToggle, type QrToggleHandle } from "@/components/QrToggle";
import { Button, ButtonLink, CopyField, Icon, Menu, Notice, type MenuItem } from "@/components/cabinet";
import { fmt, type Lang } from "@/lib/cabinet-lang";
import type { DashDict } from "@/lib/dash-i18n";
import { useShellT } from "@/lib/i18n-shell";
import { DEVICE_DEFS, isDeviceId } from "@/lib/dashboard/devices";
import { fmtDate } from "@/lib/dashboard/format";
import type { Profile } from "@/lib/dashboard/types";

export interface DeviceCardProps {
  t: DashDict;
  lang: Lang;
  profile: Profile;
  name: string;
  /** "" when the profile has no subscription token. */
  subUrl: string;
  /** "Open in Happ" target (the /add bridge in the Mini App), or null for none. */
  happUrl: string | null;
  /** No plan runs: the device is paused. */
  paused: boolean;
  /** A plan or slot runs, but not for this device (lib/device-capacity.ts). */
  slotPaused: boolean;
  resetDone: boolean;
  error: string | null;
  /** "Code for the app": AppCodeDialog for this device. */
  onRequestAppCode(): void;
  onRequestReset(): void;
  onRequestDelete(): void;
  /** Leads to the router plan; null when it is not on sale. */
  onRouterPlan: (() => void) | null;
  onDismissError(): void;
}

export function DeviceCard({ t, lang, profile, name, subUrl, happUrl, paused, slotPaused, resetDone, error, onRequestAppCode, onRequestReset, onRequestDelete, onRouterPlan, onDismissError }: DeviceCardProps) {
  const shell = useShellT();
  const def = isDeviceId(profile.deviceType) ? DEVICE_DEFS[profile.deviceType] : null;
  const isRouter = profile.deviceType === "router";
  const qrRef = useRef<QrToggleHandle>(null);

  const items: MenuItem[] = [
    { id: "app-code", kind: "action", label: isRouter ? t.router_get_code : t.app_code, icon: KeyRound, onSelect: onRequestAppCode },
    // The TV scanner lives in QrToggle, which renders only with a link.
    ...(subUrl && !isRouter ? [{ id: "scan", kind: "action", label: t.scan_tv, icon: ScanLine, onSelect: () => qrRef.current?.openScanner() } satisfies MenuItem] : []),
    { id: "reset", kind: "action", label: t.reset_hwid, icon: RotateCcw, onSelect: onRequestReset },
    { id: "sep", kind: "separator" },
    { id: "delete", kind: "action", label: t.delete_device, icon: Trash2, tone: "danger", onSelect: onRequestDelete },
  ];

  const openInHapp =
    happUrl && !paused && !slotPaused ? (
      <ButtonLink variant="ghost" size="sm" href={happUrl} iconEnd={ArrowUpRight} iconSize={16} target="_blank" rel="noopener noreferrer">
        {t.open_in_happ}
      </ButtonLink>
    ) : null;

  return (
    <article className="kc-panel kc-dev" aria-label={name}>
      <div className="kc-dev-head">
        <span className="kc-dev-icon">
          <Icon as={def?.icon ?? MonitorSmartphone} size={20} />
        </span>
        <div className="kc-dev-title">
          <h3 className="kc-h3">{name}</h3>
          <p className="kc-dev-meta">
            {paused
              ? isRouter ? t.router_paused : t.dev_paused
              : slotPaused
                ? isRouter ? t.router_slot_paused : t.dev_slot_paused
                : fmt(t.added_on, { date: fmtDate(profile.createdAt, lang) })}
          </p>
        </div>
        <Menu
          label={fmt(t.more_actions, { name })}
          items={items}
          align="end"
          trigger={(props) => (
            <button {...props} className="kc-btn kc-btn--icon kc-dev-more">
              <Icon as={Ellipsis} size={20} />
            </button>
          )}
        />
      </div>

      {isRouter ? (
        paused ? (
          onRouterPlan ? (
            <div className="kc-dev-actions">
              <Button variant="ghost" size="sm" onClick={onRouterPlan}>
                {t.router_plan_cta}
              </Button>
            </div>
          ) : (
            <p className="kc-small kc-dev-note">{t.router_no_renew}</p>
          )
        ) : slotPaused ? null : (
          <>
            <p className="kc-small kc-dev-note">{t.router_note}</p>
            <div className="kc-dev-actions">
              <Button variant="ghost" size="sm" icon={KeyRound} iconSize={16} onClick={onRequestAppCode}>
                {t.router_get_code}
              </Button>
            </div>
          </>
        )
      ) : (
        <>
          <CopyField
            className="kc-dev-link"
            value={subUrl}
            label={t.sub_link}
            copyLabel={shell.copy}
            copiedLabel={shell.copied}
            failedLabel={shell.copy_failed}
          />
          {subUrl ? (
            <QrToggle ref={qrRef} url={subUrl} leading={openInHapp} />
          ) : openInHapp ? (
            <div className="kc-dev-actions">{openInHapp}</div>
          ) : null}
        </>
      )}

      {resetDone ? (
        <Notice tone="success" className="kc-dev-notice">
          {isRouter ? t.router_reset_done : t.reset_hwid_done}
        </Notice>
      ) : null}
      {error ? (
        <Notice tone="error" className="kc-dev-notice" onDismiss={onDismissError} dismissLabel={shell.dismiss}>
          {error}
        </Notice>
      ) : null}
    </article>
  );
}
