// src/app/apps/page.tsx
//
// Our own app for every system it is out on. English on the server; the page
// switches to the visitor's language on the client like /support
// (src/i18n/resolve.ts). Text: src/i18n/apps.ts, builds: src/lib/kovra-app.ts.
import Link from "next/link";
import AppsView from "@/components/AppsView";
import { BackGlyph } from "@/components/chrome/glyphs";
import { SiteHeader } from "@/components/chrome/SiteHeader";
import NavToggles from "@/components/NavToggles";
import { landingMetadata, APPS_META } from "@/lib/site-meta";
import "./apps.css";

export const metadata = landingMetadata(APPS_META, "/apps", "The Kovra app");

export default function AppsPage() {
  return (
    <div className="ka">
      <SiteHeader home>
        <NavToggles />
        <Link href="/" className="kh-link">
          <BackGlyph className="kh-link-glyph" />
          <span className="kh-link-text" data-i18n="common.back.home.short">Home</span>
        </Link>
      </SiteHeader>

      <main>
        <AppsView />
      </main>
    </div>
  );
}
