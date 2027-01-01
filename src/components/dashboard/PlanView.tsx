// src/components/dashboard/PlanView.tsx
// Plan & billing (spec §9.4). >= 1024px: 7/5 grid, the order summary sticks
// on the right; the balance, extra-slot and subscriptions panels sit under the
// plan panel. Below: plan -> billing period -> summary -> balance -> slot ->
// subscriptions.
//
// Inside the Mini App (`embedded`) the kicker above the title and the balance
// panel go (the balance chip sits in the top bar), and the extra slot is
// offered only while a plan runs (it is sold on top of one).
//
// The router plan, where it is on sale, is one more choice: it stands beside
// an ordinary plan, so the chooser shows even while that one runs.
"use client";

import { useState, type ReactNode } from "react";
import { ArrowUpRight, Check, Plus } from "lucide-react";
import { Button, ButtonLink, Icon, Notice, cx } from "@/components/cabinet";
import type { DashHost } from "./host";
import { fmt, type Lang } from "@/lib/cabinet-lang";
import type { DashDict } from "@/lib/dash-i18n";
import { fmtDate, fmtUsd } from "@/lib/dashboard/format";
import { WALLET_KEY, buildPayOptions, choosePayKey, readPayMethod, writePayMethod, type PayRoute } from "@/lib/dashboard/pay-methods";
import { usdToCentsClient } from "@/lib/dashboard/wallet";
import { NO_ROUTER_ACCESS, offeredKinds, pricesOf, routerSaleStopped } from "@/lib/dashboard/plans";
import type { AccountData, DevicePlanKind, PlanKind, Pricing, Profile, Term } from "@/lib/dashboard/types";
import { features } from "@/lib/features";
import { OrderSummary, type OrderPaid, type OrderPending } from "./OrderSummary";
import { fmtCents } from "./WalletPanel";
import { SubsList } from "./SubsList";
import { TermRadios, discountOf, termLabel } from "./TermRadios";
import { WalletPanel } from "./WalletPanel";
import { ViewHead, useRise } from "./shared";

export interface PlanViewProps {
  t: DashDict;
  lang: Lang;
  pricing: Pricing | null;
  account: AccountData | null;
  profiles: readonly Profile[];
  /** The ordinary plan that runs, or null. */
  activeKind: DevicePlanKind | null;
  /** The plan the order is for. */
  effectiveKind: PlanKind;
  term: Term;
  onPlanKind(k: PlanKind): void;
  onTerm(t: Term): void;
  busy: boolean;
  isLoading(route: PayRoute): boolean;
  onPay(route: PayRoute): void;
  planError: string | null;
  /** A control under the error (e.g. "Top up" when the balance fell short). */
  planErrorAction?: ReactNode;
  onDismissPlanError(): void;
  /** Paid from the balance: the summary shows the result instead of the form. */
  planPaid: OrderPaid | null;
  onPlanPaidDone(): void;
  /** After a purchase with a free slot: set up a device. */
  onSetupDevice?: () => void;
  /** A payment page of this plan is open in the browser (Mini App). */
  pending: OrderPending | null;
  onBuySlot(): void;
  /** The unified balance in cents; null while unknown (no balance UI). */
  balanceCents: number | null;
  onTopup(): void;
  /** Top up exactly what the selected term is missing. */
  onTopupNeed(needCents: number): void;
  /** Inside the Telegram Mini App. */
  embedded: boolean;
  /** Telegram's bottom button binder (host), when there is one. */
  mainButton?: DashHost["mainButton"];
  /** A dialog is open over the view. */
  suspended: boolean;
}

function kindName(t: DashDict, k: PlanKind): string {
  return k === "router" ? t.plan_router : k === "plan3" ? t.plan_3dev : t.plan_1dev;
}

export function PlanView(p: PlanViewProps) {
  const { t, lang, pricing, account } = p;
  const rise = useRise();
  // Picked on this page view (wins), and remembered from earlier visits.
  const [picked, setPicked] = useState<string | null>(null);
  const [remembered] = useState<string | null>(() => (typeof window === "undefined" ? null : readPayMethod()));

  const kicker = p.embedded ? undefined : t.billing_kicker;
  if (!pricing) {
    return <ViewHead kicker={kicker} title={t.plan_title} />;
  }

  const router = account?.router ?? NO_ROUTER_ACCESS;
  const forRouter = p.effectiveKind === "router";
  const kinds = offeredKinds(p.activeKind, pricing.router !== undefined);
  // Buying a plan that runs adds time to it.
  const isRenewal = forRouter ? router.hasActive : p.activeKind !== null;
  const until = forRouter ? router.maxExpiry : (account?.maxExpiry ?? 0);
  const prices = pricesOf(pricing, p.effectiveKind);
  const sel = prices[String(p.term)];
  const total = sel?.total ?? 0;
  const disc = discountOf(sel);
  const priceCents = sel ? usdToCentsClient(sel.total) : null;
  const options = buildPayOptions({
    lang,
    t,
    priceUsd: sel?.total,
    lavaEnabled: pricing.lavaEnabled,
    wallet: p.balanceCents !== null ? { balanceCents: p.balanceCents, priceCents } : null,
  });
  const key = choosePayKey(options, picked, remembered);
  const selected = options.find((o) => o.key === key) ?? options[0];

  const onSelect = (k: string) => {
    setPicked(k);
    writePayMethod(k);
    // Another method is another payment: the page opened for this one is not reopened.
    p.pending?.onForget();
  };

  // The balance row shows but does not cover the price: offer the missing amount.
  const walletRow = options.find((o) => o.key === WALLET_KEY);
  const needCents = walletRow?.disabled && priceCents !== null && p.balanceCents !== null ? priceCents - p.balanceCents : 0;
  const topupNeed =
    needCents > 0 ? { label: fmt(t.wallet_topup_need, { amount: fmtCents(needCents, lang) }), onClick: () => p.onTopupNeed(needCents) } : null;

  const r1 = rise(1);
  const r2 = rise(2);
  const r3 = rise(3);

  return (
    <>
      <ViewHead kicker={kicker} title={t.plan_title} />
      <div className="kc-plan-grid">
        <section className={cx("kc-panel kc-plan-main", r1.className)} style={r1.style} aria-labelledby="kc-plan-choose">
          <div className="kc-stack">
            <h2 id="kc-plan-choose" className="kc-h2">
              {isRenewal && kinds.length === 1 ? t.plan_title_renew : t.plan_title_new}
            </h2>
            {routerSaleStopped(account, p.profiles, pricing.router !== undefined) ? <Notice tone="info">{t.router_sale_off}</Notice> : null}
            {kinds.length > 1 ? (
              <fieldset className="kc-kinds">
                <legend className="kc-label kc-kinds-legend">{kinds.includes("router") ? t.plan_kind_any : t.plan_kind_label}</legend>
                <div className={cx("kc-kinds-grid", kinds.length === 3 && "kc-kinds-grid--three")}>
                  {kinds.map((k) => {
                    const pm = pricesOf(pricing, k)[String(p.term)];
                    return (
                      <label key={k} className="kc-tile kc-kind-tile">
                        <input className="kc-sr" type="radio" name="kc-plan-kind" value={k} checked={p.effectiveKind === k} disabled={p.busy} onChange={() => p.onPlanKind(k)} />
                        <span className="kc-tile-check" aria-hidden="true">
                          <Icon as={Check} size={12} />
                        </span>
                        <span className="kc-kind-label">{kindName(t, k)}</span>
                        {pm ? <span className="kc-kind-sub">{fmt(t.per_month, { price: fmtUsd(pm.perMonth, lang) })}</span> : null}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ) : null}
            {isRenewal ? (
              <>
                <div className="kc-renew-row">
                  <div>
                    <p className="kc-small">{t.current_plan}</p>
                    <p className="kc-h3">{kindName(t, p.effectiveKind)}</p>
                  </div>
                  <p className="kc-renew-until">{fmt(t.current_until, { date: fmtDate(until, lang) })}</p>
                </div>
                <p className="kc-small">{forRouter ? t.renew_note_router : t.renew_note}</p>
              </>
            ) : forRouter ? (
              <div className="kc-router-note">
                <p className="kc-small">{t.plan_router_note}</p>
                {features.routerInstallUrl ? (
                  <ButtonLink variant="ghost" size="sm" href={features.routerInstallUrl} iconEnd={ArrowUpRight} iconSize={16} target="_blank" rel="noopener noreferrer">
                    {t.router_install}
                  </ButtonLink>
                ) : null}
              </div>
            ) : null}
          </div>
          <hr className="kc-hair kc-plan-hair" />
          <TermRadios t={t} lang={lang} term={p.term} prices={prices} disabled={p.busy} onChange={p.onTerm} />
        </section>

        <div className={cx("kc-plan-side", r2.className)} style={r2.style}>
          <OrderSummary
            t={t}
            lang={lang}
            total={total}
            perMonth={sel?.perMonth ?? 0}
            refTotal={(sel?.refMonthly ?? 0) * p.term}
            disc={disc}
            termText={termLabel(t, p.term)}
            isRenewal={isRenewal}
            options={options}
            selected={selected}
            onSelect={onSelect}
            busy={p.busy}
            loading={p.isLoading(selected.route)}
            onPay={() => p.onPay(selected.route)}
            error={p.planError}
            errorAction={p.planErrorAction}
            onDismissError={p.onDismissPlanError}
            paid={p.planPaid}
            onPaidDone={p.onPlanPaidDone}
            onSetupDevice={p.onSetupDevice}
            pending={p.pending}
            topupNeed={topupNeed}
            mainButton={p.mainButton}
            suspended={p.suspended}
          />
        </div>

        <div className={cx("kc-plan-extra", r3.className)} style={r3.style}>
          {p.balanceCents !== null && !p.embedded ? (
            <WalletPanel t={t} lang={lang} balanceCents={p.balanceCents} onTopup={p.onTopup} disabled={p.busy} />
          ) : null}
          {p.activeKind !== null && !forRouter ? (
          <section className="kc-panel kc-slotpanel" aria-labelledby="kc-slot-title">
            <div className="kc-slotpanel-text">
              <h2 id="kc-slot-title" className="kc-h3">
                {t.slot_title}
              </h2>
              <p className="kc-small">{fmt(t.slot_body, { days: pricing.deviceAddonDays })}</p>
              <p className="kc-slotpanel-price">{fmt(t.slot_price, { price: fmtUsd(pricing.deviceAddonPrice, lang), days: pricing.deviceAddonDays })}</p>
            </div>
            <Button variant="ghost" icon={Plus} onClick={p.onBuySlot} disabled={p.busy}>
              {t.slot_buy}
            </Button>
          </section>
          ) : null}
          {account ? <SubsList t={t} lang={lang} subs={account.subs} /> : null}
        </div>
      </div>
    </>
  );
}
