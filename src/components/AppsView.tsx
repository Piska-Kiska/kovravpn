// src/components/AppsView.tsx
//
// The body of /apps in the visitor's language (src/i18n/apps.ts): the builds
// of our app with those of the visitor's own system in front, how to sign in,
// and what to know before installing. Laid out like the support page
// (components/SupportView.tsx).
"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ArrowUpRight, Download } from "lucide-react";
import { APPS } from "@/i18n/apps";
import { useLang } from "@/i18n/useLang";
import { APP_BUILDS, APP_SUMS_HREF, appSystem, buildsFor, type AppSystem } from "@/lib/kovra-app";

const LINK_CLASS = "text-nm-accent hover:underline";

const noChange = (): (() => void) => () => {};
const thisSystem = (): AppSystem | null => appSystem(navigator.userAgent, navigator.maxTouchPoints);
const serverSystem = (): AppSystem | null => null;

export default function AppsView() {
  const lang = useLang();
  const d = APPS[lang];
  // The server does not know the visitor's system: its order is the list's own.
  const system = useSyncExternalStore(noChange, thisSystem, serverSystem);
  const deb = APP_BUILDS.find((b) => b.id === "linux-deb")?.file ?? "";

  const android = (
    <section className="space-y-2">
      <h2 className="text-lg font-semibold text-nm-text">{d.androidH}</h2>
      <p>
        {d.android}{" "}
        <Link href="/guide" className={LINK_CLASS}>
          {d.guide}
        </Link>
        .
      </p>
    </section>
  );

  return (
    <article className="space-y-10" lang={lang}>
      <header className="space-y-3">
        <h1 className="font-heading text-3xl md:text-4xl font-bold text-nm-text tracking-tight">{d.title}</h1>
        <p className="text-base leading-relaxed text-nm-text-secondary">{d.intro}</p>
      </header>

      <div className="space-y-10 text-sm leading-relaxed text-nm-text-secondary">
        {system === "android" ? android : null}

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-nm-text">{d.getH}</h2>
          <ul className="border-t border-nm-text/10">
            {buildsFor(system).map((b) => {
              const Icon = b.file === null ? ArrowUpRight : Download;
              return (
                <li key={b.id} className="border-b border-nm-text/10">
                  <a
                    href={b.href}
                    className="group flex items-center justify-between gap-4 py-4"
                    {...(b.file === null ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-baseline gap-x-3 text-base font-medium text-nm-text">
                        {d.builds[b.id].name}
                        {b.system === system ? <span className="text-xs font-normal text-nm-accent">{d.yours}</span> : null}
                      </span>
                      <span className="block">{d.builds[b.id].note}</span>
                    </span>
                    <Icon size={18} aria-hidden="true" className="shrink-0 transition-colors group-hover:text-nm-text" />
                  </a>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-nm-text">{d.signH}</h2>
          <ol className="list-decimal space-y-2 pl-5">
            {d.sign.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <p>{d.signNote}</p>
          <p>
            <Link href="/dashboard" className={LINK_CLASS}>
              {d.cabinet}
            </Link>
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-nm-text">{d.knowH}</h2>
          <p>{d.iphone}</p>
          <p>{d.windows}</p>
          <p className="break-words">{d.linux.replace("{deb}", deb)}</p>
          <p>{d.updates}</p>
          <p>
            <a href={APP_SUMS_HREF} className={LINK_CLASS}>
              {d.sums}
            </a>
          </p>
        </section>

        {system === "android" ? null : android}
      </div>
    </article>
  );
}
