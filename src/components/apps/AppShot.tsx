// src/components/apps/AppShot.tsx
//
// Pictures of our own app on /apps and on the landing: the app's real
// interface, drawn in the page's language and in both themes, inside a plain
// phone or window frame. Files: public/apps/<screen>-<theme>-<lang>.webp.
//
// Both themes are in the markup and CSS shows one (app-shot.css): the theme is
// known on <html> before React runs, so the picture never blinks. The hidden
// one is lazy and not rendered, so a browser does not fetch it.

import Image from "next/image";
import type { Lang } from "@/i18n/dict";
import "./app-shot.css";

const SCREENS = {
  "phone-home": { frame: "phone", width: 804, height: 1748 },
  "phone-locations": { frame: "phone", width: 804, height: 1748 },
  "window-home": { frame: "window", width: 960, height: 1440 },
  "window-sign-in": { frame: "window", width: 960, height: 1440 },
} as const;

export type AppScreen = keyof typeof SCREENS;

export interface AppShotProps {
  screen: AppScreen;
  lang: Lang;
  /** What the picture shows; empty when the text beside it already says so. */
  alt: string;
  className?: string;
}

export function AppShot({ screen, lang, alt, className = "" }: AppShotProps) {
  const { frame, width, height } = SCREENS[screen];
  return (
    <div className={`kshot kshot-${frame} ${className}`.trim()}>
      {frame === "window" ? <div className="kshot-bar" aria-hidden="true"><i /><i /><i /></div> : null}
      <div className="kshot-screen">
        {(["dark", "light"] as const).map((theme) => (
          <Image
            key={theme}
            src={`/apps/${screen}-${theme}-${lang}.webp`}
            width={width}
            height={height}
            alt={alt}
            loading="lazy"
            unoptimized
            className={`kshot-${theme}`}
          />
        ))}
      </div>
    </div>
  );
}

/** The computer's window with the phone in front of it. */
export function AppDuo({ lang, alt, className = "" }: Omit<AppShotProps, "screen">) {
  return (
    <div className={`kduo ${className}`.trim()}>
      <AppShot screen="window-home" lang={lang} alt={alt} />
      <AppShot screen="phone-home" lang={lang} alt="" />
    </div>
  );
}
