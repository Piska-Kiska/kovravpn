// src/components/RouterView.tsx
//
// The body of /router in the visitor's language (src/i18n/router.ts): what
// Kovra on a router does, whether the router fits (before paying), the install
// steps with commands to copy, and what to know. Styles: src/app/apps/apps.css
// (the frame it shares with /apps) and src/app/router/router.css.
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, Check, Copy } from "lucide-react";
import { ROUTER, ROUTER_MENU, type RouterDoc } from "@/i18n/router";
import { useLang } from "@/i18n/useLang";
import { copyText } from "@/lib/clipboard";
import { features } from "@/lib/features";
import { ROUTER_INSTALL_COMMAND, ROUTER_PACKAGES, ROUTER_SUMS_HREF, routerFileHref } from "@/lib/kovra-router";
import { PLAN_PRICES, usd } from "@/lib/plan-prices";

const CHECK_COMMAND = "grep RELEASE /etc/openwrt_release; uname -m; df -h /";
const SSH_COMMAND = "ssh root@192.168.1.1";
const REMOVE_COMMANDS = ["opkg remove luci-app-kovra kovra-router", "apk del luci-app-kovra kovra-router"] as const;

type CopyState = "idle" | "copied" | "failed";

/** A command with a copy button; "Copied" only after it reached the clipboard. */
function Command({ d, value }: { d: RouterDoc; value: string }) {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const onCopy = async () => {
    const ok = await copyText(value);
    setState(ok ? "copied" : "failed");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), ok ? 2000 : 6000);
  };

  const Icon = state === "copied" ? Check : Copy;
  return (
    <div className="kr-cmd">
      <code translate="no">{value}</code>
      <button type="button" onClick={onCopy}>
        <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
        {state === "copied" ? d.copied : d.copy}
      </button>
      <span className="kr-cmd-msg" role="status">{state === "failed" ? d.copyFailed : ""}</span>
    </div>
  );
}

/** A sentence with the place in the router's menu, never broken across lines. */
function WithMenu({ text }: { text: string }) {
  const [before, after = ""] = text.split("{menu}");
  return (
    <>
      {before}
      <span className="kr-nowrap" translate="no">{ROUTER_MENU}</span>
      {after}
    </>
  );
}

export default function RouterView() {
  const lang = useLang();
  const d = ROUTER[lang];
  const onSale = features.routerOnSale;
  const price = d.price
    .replace("{m1}", usd(PLAN_PRICES.router[1].total))
    .replace("{m6}", usd(PLAN_PRICES.router[6].total))
    .replace("{m12}", usd(PLAN_PRICES.router[12].total));

  return (
    <article lang={lang}>
      <header className="ka-wrap ka-hero">
        <div>
          <h1 className="ka-h1">
            {d.title}
            <span className="ka-dot" aria-hidden="true">.</span>
          </h1>
          <p className="ka-text">{d.intro}</p>
          <div className="ka-cta">
            <a className="k-btn k-btn-gold" href="#install">
              {d.toInstall}
              <ArrowDown size={18} strokeWidth={1.5} aria-hidden="true" />
            </a>
            {onSale ? <Link className="k-btn k-btn-ghost" href="/#pricing">{d.toPlan}</Link> : null}
          </div>
          <p className="ka-file">{onSale ? price : d.saleOff}</p>
        </div>
        {/* Kovra's page on the router: Russian or English, always dark */}
        <div className="kr-shot">
          <Image src={`/apps/router-page-${lang === "ru" ? "ru" : "en"}.webp`} width={1436} height={1090} alt={d.alt} unoptimized priority />
        </div>
      </header>

      <section className="ka-wrap ka-know" id="fit">
        <h2 className="ka-h2">{d.fitH}</h2>
        <dl>
          {d.fit.map((f) => (
            <div key={f.t}>
              <dt>{f.t}</dt>
              <dd>{f.b}</dd>
            </div>
          ))}
          <div>
            <dt>{onSale ? d.checkT : d.checkOffT}</dt>
            <dd>
              {d.checkB}
              <Command d={d} value={CHECK_COMMAND} />
            </dd>
          </div>
        </dl>
      </section>

      <section className="kr-install" id="install">
        <div className="ka-wrap">
          <h2 className="ka-h2">{d.installH}</h2>
          <ol className="ka-steps">
            <li>
              <div>
                <h3>{d.addT}</h3>
                <p>{onSale ? d.addB : d.addOffB}</p>
                <p><Link href="/dashboard" className="ka-link">{d.cabinet}</Link></p>
              </div>
            </li>
            <li>
              <div>
                <h3>{d.sshT}</h3>
                <p>{d.sshB}</p>
                <Command d={d} value={SSH_COMMAND} />
              </div>
            </li>
            <li>
              <div>
                <h3>{d.runT}</h3>
                <p>{d.runB}</p>
                <Command d={d} value={ROUTER_INSTALL_COMMAND} />
              </div>
            </li>
            <li>
              <div>
                <h3>{d.codeT}</h3>
                <p><WithMenu text={d.codeB} /></p>
              </div>
            </li>
            <li>
              <div>
                <h3>{d.onT}</h3>
                <p>{d.onB}</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section className="ka-wrap ka-know kr-know">
        <h2 className="ka-h2">{d.knowH}</h2>
        <dl>
          {d.know.map((k, i) => (
            <div key={k.t}>
              <dt>{k.t}</dt>
              <dd>
                {k.b}
                {i === 0 ? <> <Link href="/support" className="ka-link">{d.support}</Link></> : null}
              </dd>
            </div>
          ))}
          <div>
            <dt>{d.removeT}</dt>
            <dd>
              {d.removeB}
              {REMOVE_COMMANDS.map((c) => <Command key={c} d={d} value={c} />)}
            </dd>
          </div>
          <div>
            <dt>{d.filesT}</dt>
            <dd>
              {d.filesB}
              <ul className="kr-files">
                {["install.sh", ...ROUTER_PACKAGES.flatMap((p) => p.files)].map((f) => (
                  <li key={f}><a className="ka-link" href={routerFileHref(f)}>{f}</a></li>
                ))}
              </ul>
              <a className="ka-link" href={ROUTER_SUMS_HREF}>{d.sums}</a>
            </dd>
          </div>
        </dl>
      </section>

      <section className="ka-wrap ka-end">
        <h2 className="ka-h2">{d.noAccount}</h2>
        <div className="ka-cta">
          <Link className="k-btn k-btn-gold" href="/register">{d.register}</Link>
          {onSale ? <Link className="k-btn k-btn-ghost" href="/#pricing">{d.pricing}</Link> : null}
        </div>
      </section>
    </article>
  );
}
