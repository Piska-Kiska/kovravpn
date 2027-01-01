// src/lib/own-app.ts
//
// Whether a request names itself as our own app (Kovra for iPhone and iPad,
// Android, macOS, Windows and Linux), by its User-Agent.
//
// The app's client sends one of two shapes (`device_id.rs` of the app,
// `format_user_agent`; the brand's name from its `brand.rs`):
//
//   Kovra/<version> (<platform>; appstore|play)   a build from a store
//   Kovra-Desktop/<version> (<platform>)          a build downloaded from us:
//                                                 the computers and the APK,
//                                                 and the router package, whose
//                                                 platform is "OpenWrt <arch>"
//
// The two answer different questions. Both are our app, and may take a link by
// a claim (isOwnAppUa). Only the first is a store build, whose texts may not
// sell (isStoreAppUa, read by lib/client-dist.ts).
//
// This is a filter, not a proof: anyone can send a User-Agent. It is used
// where being wrong in the "yes" direction is bounded by something else - the
// one decision that reads it (lib/sub-access.ts: a redeemed "code for the app"
// lets our app take the link) also needs the link itself and the owner's code
// spent minutes ago. What the filter does there is keep another client (Happ
// on a third device, refreshing in the background) from taking what the owner
// asked for in our app.
//
// Anchored at both ends: a UA that merely carries our name somewhere is not
// our app as it ships.
//
// No imports on purpose: tests load this file under plain Node type stripping.

/** Longer than any User-Agent of ours; a longer one is not ours. */
const UA_MAX_LENGTH = 512;

const STORE_UA_RE = /^Kovra\/[^\s()]+ \([^();]+;\s*(?:appstore|play)\)$/;
const DIRECT_UA_RE = /^Kovra-Desktop\/[^\s()]+ \([^();]+\)$/;
const ROUTER_UA_RE = /^Kovra-Desktop\/[^\s()]+ \(OpenWrt(?: [^();]+)?\)$/;

/** The agent without the spaces around it, or null for one that cannot be ours. */
function readable(ua: string | null | undefined): string | null {
  if (typeof ua !== "string") return null;
  const trimmed = ua.trim();
  return trimmed === "" || trimmed.length > UA_MAX_LENGTH ? null : trimmed;
}

/** Whether this User-Agent is one our own app sends. Anything else, an empty or missing one included, is false. */
export function isOwnAppUa(ua: string | null | undefined): boolean {
  const agent = readable(ua);
  return agent !== null && (STORE_UA_RE.test(agent) || DIRECT_UA_RE.test(agent));
}

/** Whether this User-Agent is one a store build of our app sends. */
export function isStoreAppUa(ua: string | null | undefined): boolean {
  const agent = readable(ua);
  return agent !== null && STORE_UA_RE.test(agent);
}

/** Whether this User-Agent is the one our router package sends. */
export function isRouterAppUa(ua: string | null | undefined): boolean {
  const agent = readable(ua);
  return agent !== null && ROUTER_UA_RE.test(agent);
}
