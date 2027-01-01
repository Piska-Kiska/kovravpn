// src/components/dashboard/SetupSteps.tsx
// Three numbered steps shown right after a device is created: install Happ,
// add the link, connect. A router has its own three (RouterSteps): it takes a
// code, not the link. Scrolled into view with focus on its heading.
"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight, Check, Copy, Download } from "lucide-react";
import { Button, ButtonLink } from "@/components/cabinet";
import { fmt } from "@/lib/cabinet-lang";
import type { DashDict } from "@/lib/dash-i18n";
import { useShellT } from "@/lib/i18n-shell";
import { happLinkFor, incyLinkFor } from "@/lib/dashboard/apps";
import { DEVICE_DEFS, type AppDeviceId, type DeviceId } from "@/lib/dashboard/devices";
import { RouterSteps } from "./RouterSteps";

export interface SetupStepsProps {
  t: DashDict;
  device: DeviceId;
  /** Every server has the device already (a reserve UUID): no waiting line. */
  instant: boolean;
  subUrl: string;
  /** "Open in Happ" target (the /add bridge in the Mini App), or null for none. */
  happUrl: string | null;
  copied: boolean;
  onCopy(): void;
  /** Opens the code dialog for this device (a router signs in with a code). */
  onGetCode(): void;
  onDone(): void;
}

export function SetupSteps({ t, device, instant, subUrl, happUrl, copied, onCopy, onGetCode, onDone }: SetupStepsProps) {
  const name = t[DEVICE_DEFS[device].nameKey];
  const titleRef = useRef<HTMLHeadingElement>(null);
  const boxRef = useRef<HTMLElement>(null);

  useEffect(() => {
    boxRef.current?.scrollIntoView({ block: "nearest" });
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section ref={boxRef} className="kc-panel kc-panel--accent kc-setup kc-enter" aria-labelledby="kc-setup-title">
      <h3 id="kc-setup-title" ref={titleRef} tabIndex={-1} className="kc-h2">
        {fmt(t.setup_title, { device: name })}
      </h3>
      {/* A reserve UUID (lib/uuid-pool.ts) is on every server already: nothing
          to say. A fresh one: panels (DE/UK/US) take it at once; PRO nodes pull
          the list every 120 s from an answer cached up to 60 s: "within 3 minutes". */}
      {instant ? null : <p className="kc-small">{t.setup_locations}</p>}
      {device === "router" ? (
        <RouterSteps t={t} onGetCode={onGetCode} />
      ) : (
        <AppSteps t={t} device={device} name={name} subUrl={subUrl} happUrl={happUrl} copied={copied} onCopy={onCopy} />
      )}
      <div className="kc-setup-foot">
        <Button variant="quiet" size="sm" onClick={onDone}>
          {t.done}
        </Button>
      </div>
    </section>
  );
}

interface AppStepsProps extends Pick<SetupStepsProps, "t" | "subUrl" | "happUrl" | "copied" | "onCopy"> {
  device: AppDeviceId;
  name: string;
}

/** Install Happ, add the link, connect. */
function AppSteps({ t, device, name, subUrl, happUrl, copied, onCopy }: AppStepsProps) {
  const shell = useShellT();
  const isWindowsExe = device === "windows";
  /** Our own app is out for these; /apps says how to sign in to it. */
  const hasKovraApp = device === "iphone" || device === "mac" || device === "windows";
  return (
    <ol className="kc-steps">
      <li className="kc-step">
        <span className="kc-step-n" aria-hidden="true">01</span>
        <div className="kc-step-body">
          <p className="kc-h3">{t.step1_t}</p>
          <p className="kc-small">{fmt(t.step1_b, { device: name })}</p>
          <div className="kc-step-actions">
            <ButtonLink
              variant="ghost"
              size="sm"
              href={happLinkFor(device)}
              icon={isWindowsExe ? Download : undefined}
              iconEnd={isWindowsExe ? undefined : ArrowUpRight}
              iconSize={16}
              target={isWindowsExe ? undefined : "_blank"}
              rel={isWindowsExe ? undefined : "noopener noreferrer"}
            >
              {t.get_happ}
            </ButtonLink>
            <ButtonLink variant="quiet" size="sm" href={incyLinkFor(device)} target="_blank" rel="noopener noreferrer">
              {t.step_incy}
            </ButtonLink>
            {hasKovraApp ? (
              <ButtonLink variant="quiet" size="sm" href="/apps" target="_blank" rel="noopener noreferrer">
                {t.get_kovra}
              </ButtonLink>
            ) : null}
          </div>
        </div>
      </li>
      <li className="kc-step">
        <span className="kc-step-n" aria-hidden="true">02</span>
        <div className="kc-step-body">
          <p className="kc-h3">{t.step2_t}</p>
          <p className="kc-small">{t.step2_b}</p>
          <div className="kc-step-actions">
            {happUrl ? (
              <ButtonLink variant="ghost" size="sm" href={happUrl} iconEnd={ArrowUpRight} iconSize={16} target="_blank" rel="noopener noreferrer">
                {t.open_in_happ}
              </ButtonLink>
            ) : null}
            <Button variant="ghost" size="sm" icon={copied ? Check : Copy} iconSize={16} onClick={onCopy} disabled={!subUrl}>
              {copied ? shell.copied : shell.copy}
            </Button>
            <span className="kc-sr" aria-live="polite">
              {copied ? shell.copied : ""}
            </span>
          </div>
        </div>
      </li>
      <li className="kc-step">
        <span className="kc-step-n" aria-hidden="true">03</span>
        <div className="kc-step-body">
          <p className="kc-h3">{t.step3_t}</p>
          <p className="kc-small">{t.step3_b}</p>
        </div>
      </li>
    </ol>
  );
}
