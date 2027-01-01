// src/components/dashboard/RouterSteps.tsx
// The setup steps of a router: install Kovra on OpenWrt, sign in with a code,
// choose a country and turn it on. The buttons people press on the router are
// named as its own page names them (Russian in ru, English elsewhere: the page
// speaks those two languages).
import { ArrowUpRight, KeyRound } from "lucide-react";
import { Button, ButtonLink } from "@/components/cabinet";
import type { DashDict } from "@/lib/dash-i18n";
import { features } from "@/lib/features";
import { RouterText } from "./RouterText";

export function RouterSteps({ t, onGetCode }: { t: DashDict; onGetCode(): void }) {
  return (
    <ol className="kc-steps">
      <li className="kc-step">
        <span className="kc-step-n" aria-hidden="true">01</span>
        <div className="kc-step-body">
          <p className="kc-h3">{t.router_step1_t}</p>
          <p className="kc-small">{t.router_step1_b}</p>
          {features.routerInstallUrl ? (
            <div className="kc-step-actions">
              <ButtonLink variant="ghost" size="sm" href={features.routerInstallUrl} iconEnd={ArrowUpRight} iconSize={16} target="_blank" rel="noopener noreferrer">
                {t.router_install}
              </ButtonLink>
            </div>
          ) : null}
        </div>
      </li>
      <li className="kc-step">
        <span className="kc-step-n" aria-hidden="true">02</span>
        <div className="kc-step-body">
          <p className="kc-h3">{t.router_step2_t}</p>
          <p className="kc-small">
            <RouterText text={t.router_step2_b} />
          </p>
          <div className="kc-step-actions">
            <Button variant="ghost" size="sm" icon={KeyRound} iconSize={16} onClick={onGetCode}>
              {t.router_get_code}
            </Button>
          </div>
        </div>
      </li>
      <li className="kc-step">
        <span className="kc-step-n" aria-hidden="true">03</span>
        <div className="kc-step-body">
          <p className="kc-h3">{t.router_step3_t}</p>
          <p className="kc-small">{t.router_step3_b}</p>
        </div>
      </li>
    </ol>
  );
}
