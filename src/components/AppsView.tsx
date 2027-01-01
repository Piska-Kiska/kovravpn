// src/components/AppsView.tsx
//
// The body of /apps in the visitor's language (src/i18n/apps.ts): a first
// screen with the file for the visitor's own system, every build on a board of
// systems with that system in front, what the app looks like, how to sign in,
// and what to know before installing. Styles: src/app/apps/apps.css.
"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ArrowDown, ArrowUpRight, Download } from "lucide-react";
import { AppDuo, AppShot } from "@/components/apps/AppShot";
import Reveal from "@/components/fx/Reveal";
import { APPS } from "@/i18n/apps";
import { useLang } from "@/i18n/useLang";
import { features } from "@/lib/features";
import { APP_BUILDS, APP_SUMS_HREF, appGroups, appSystem, type AppBuild, type AppSystem } from "@/lib/kovra-app";

const DEB_COMMAND = "sudo apt install ./{deb}";

const noChange = (): (() => void) => () => {};
const thisSystem = (): AppSystem | null => appSystem(navigator.userAgent, navigator.maxTouchPoints);
const serverSystem = (): AppSystem | null => null;

/** A store opens in its own tab; a file of ours downloads in place. */
function buildLink(b: AppBuild): { href: string; target?: "_blank"; rel?: string } {
  return b.file === null ? { href: b.href, target: "_blank", rel: "noopener noreferrer" } : { href: b.href };
}

function BuildIcon({ build }: { build: AppBuild }) {
  const Icon = build.file === null ? ArrowUpRight : Download;
  return <Icon size={18} strokeWidth={1.5} aria-hidden="true" />;
}

export default function AppsView() {
  const lang = useLang();
  const d = APPS[lang];
  // The server does not know the visitor's system: its order is the list's own.
  const system = useSyncExternalStore(noChange, thisSystem, serverSystem);
  const groups = appGroups(system);
  const own = groups.find((g) => g.system === system) ?? null;
  const [mine, other] = own?.builds ?? [];
  const deb = APP_BUILDS.find((b) => b.id === "linux-deb")?.file ?? "";
  const [linuxBefore, linuxAfter = ""] = d.linux.split(DEB_COMMAND);

  const android = (
    <li className="ka-group" key="android">
      <div className="ka-sys">
        <h3>{d.androidH}</h3>
        {system === "android" ? <span className="ka-yours">{d.yours}</span> : null}
      </div>
      <p className="ka-plain">
        {d.android}{" "}
        <Link href="/guide" className="ka-link">
          {d.guide}
        </Link>
      </p>
    </li>
  );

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
            {own !== null && mine !== undefined ? (
              <a className="k-btn k-btn-gold" {...buildLink(mine)}>
                {d.get[own.system]}
                <BuildIcon build={mine} />
              </a>
            ) : null}
            <a className={`k-btn ${own === null ? "k-btn-gold" : "k-btn-ghost"}`} href="#get">
              {d.all}
              <ArrowDown size={18} strokeWidth={1.5} aria-hidden="true" />
            </a>
          </div>
          <p className="ka-file">
            {mine !== undefined ? `${d.builds[mine.id].name}. ${d.builds[mine.id].note}.` : null}
            {other !== undefined ? (
              <>
                <br />
                {d.other}{" "}
                <a className="ka-link" {...buildLink(other)}>
                  {d.builds[other.id].name}
                </a>
              </>
            ) : null}
          </p>
        </div>
        <AppDuo lang={lang} alt={d.altHome} />
      </header>

      <section className="ka-wrap ka-get" id="get">
        <h2 className="ka-h2">{d.getH}</h2>
        <ul className="ka-board">
          {system === "android" ? android : null}
          {groups.map((g) => (
            <li className="ka-group" key={g.system}>
              <div className="ka-sys">
                <h3>{d.systems[g.system]}</h3>
                {g.system === system ? <span className="ka-yours">{d.yours}</span> : null}
              </div>
              <ul className="ka-rows">
                {g.builds.map((b) => (
                  <li key={b.id}>
                    <a className="ka-row" {...buildLink(b)}>
                      <span>
                        <b>{d.builds[b.id].name}</b>
                        <small>{d.builds[b.id].note}</small>
                      </span>
                      <code>{b.file === null ? "" : b.file.slice(b.file.lastIndexOf("."))}</code>
                      <BuildIcon build={b} />
                    </a>
                  </li>
                ))}
              </ul>
            </li>
          ))}
          {system === "android" ? null : android}
        </ul>
        <p className="ka-sums">
          <a href={APP_SUMS_HREF} className="ka-link">
            {d.sums}
          </a>
        </p>
      </section>

      <section className="ka-look">
        <div className="ka-wrap ka-look-in">
          <div className="ka-look-text">
            <h2 className="ka-h2">{d.lookH}</h2>
            <dl className="ka-points">
              {d.look.map((p) => (
                <div key={p.t}>
                  <dt>{p.t}</dt>
                  <dd>{p.b}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Reveal className="ka-look-shot">
            <AppShot screen="phone-locations" lang={lang} alt={d.altLocations} />
          </Reveal>
        </div>
      </section>

      <section className="ka-wrap ka-sign">
        <AppShot screen="window-sign-in" lang={lang} alt={d.altSign} />
        <div>
          <h2 className="ka-h2">{d.signH}</h2>
          <ol className="ka-steps">
            {d.sign.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <p className="ka-text">{d.signNote}</p>
          <p className="ka-text">
            <Link href="/dashboard" className="ka-link">
              {d.cabinet}
            </Link>
          </p>
        </div>
      </section>

      <section className="ka-wrap ka-know">
        <h2 className="ka-h2">{d.knowH}</h2>
        <dl>
          <div>
            <dt>{d.systems.iphone}</dt>
            <dd>{d.iphone}</dd>
          </div>
          <div>
            <dt>{d.systems.windows}</dt>
            <dd>{d.windows}</dd>
          </div>
          <div>
            <dt>{d.systems.linux}</dt>
            <dd>
              {linuxBefore}
              <code>{DEB_COMMAND.replace("{deb}", deb)}</code>
              {linuxAfter}
            </dd>
          </div>
          <div>
            <dt>{d.updatesH}</dt>
            <dd>{d.updates}</dd>
          </div>
          {features.routerInstallUrl !== null ? (
            <div>
              <dt>{d.routerH}</dt>
              <dd>
                {d.router} <Link href="/router" className="ka-link">{d.routerLink}</Link>
              </dd>
            </div>
          ) : null}
        </dl>
      </section>

      <section className="ka-wrap ka-end">
        <h2 className="ka-h2">{d.noAccount}</h2>
        <div className="ka-cta">
          <Link className="k-btn k-btn-gold" href="/register">{d.register}</Link>
          <Link className="k-btn k-btn-ghost" href="/#pricing">{d.pricing}</Link>
        </div>
      </section>
    </article>
  );
}
