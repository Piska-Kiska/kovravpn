// src/app/router/page.tsx
//
// Kovra on an OpenWrt router: whether it fits, how to install it, what to know.
// English on the server; the page switches to the visitor's language on the
// client like /apps (src/i18n/resolve.ts). Text: src/i18n/router.ts, files and
// the command: src/lib/kovra-router.ts.
import Link from "next/link";
import RouterView from "@/components/RouterView";
import { BackGlyph } from "@/components/chrome/glyphs";
import { SiteHeader } from "@/components/chrome/SiteHeader";
import NavToggles from "@/components/NavToggles";
import { features } from "@/lib/features";
import { routerSchemas } from "@/lib/router-schema";
import { landingMetadata, ROUTER_META } from "@/lib/site-meta";
import { jsonLd } from "@/lib/structured-data";
import "../apps/apps.css";
import "./router.css";

export const metadata = landingMetadata(ROUTER_META, "/router", "Kovra on your router");

export default function RouterPage() {
  return (
    <div className="ka kr">
      {routerSchemas(features.routerOnSale).map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      ))}
      <SiteHeader home>
        <NavToggles />
        <Link href="/" className="kh-link">
          <BackGlyph className="kh-link-glyph" />
          <span className="kh-link-text" data-i18n="common.back.home.short">Home</span>
        </Link>
      </SiteHeader>

      <main>
        <RouterView />
      </main>
    </div>
  );
}
