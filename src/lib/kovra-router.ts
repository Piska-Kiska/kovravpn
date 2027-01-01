// src/lib/kovra-router.ts
//
// Kovra for OpenWrt routers: its version, its files and the command that
// installs it. /router shows the command, /router/install.sh and
// /download/router-v<version>/<file> lead to the files. They are a release of
// their own beside the app's (src/lib/kovra-app.ts), with its own numbers.
//
// The release is made by router/scripts/release.py of the app's repository:
// its install.sh holds the sum of its own SHA256SUMS, so the files of a
// published version are never replaced, a change is a new version.
//
// Plain data with no I/O: tests load it under type stripping.

import { RELEASE_FILES } from "./kovra-app";

/** A new release changes this line. */
export const ROUTER_VERSION = "0.1.0";

/** The release's tag and the folder of its files in /download. */
const ROUTER_RELEASE = `router-v${ROUTER_VERSION}`;
const INSTALLER = "install.sh";
const SUMS = "SHA256SUMS";

export type RouterSystem = "24.10" | "25.12";

/** The packages by the system they are made for: `.ipk` for opkg, `.apk` for apk. */
export const ROUTER_PACKAGES: readonly { readonly system: RouterSystem; readonly files: readonly string[] }[] = [
  {
    system: "24.10",
    files: [
      `kovra-router_${ROUTER_VERSION}-r1_aarch64.ipk`,
      `kovra-router_${ROUTER_VERSION}-r1_x86_64.ipk`,
      `luci-app-kovra_${ROUTER_VERSION}-r1_all.ipk`,
    ],
  },
  {
    system: "25.12",
    files: [
      `kovra-router-${ROUTER_VERSION}-r1_aarch64.apk`,
      `kovra-router-${ROUTER_VERSION}-r1_x86_64.apk`,
      `luci-app-kovra-${ROUTER_VERSION}-r1_all.apk`,
    ],
  },
];

const ROUTER_FILE_NAMES: ReadonlySet<string> = new Set([INSTALLER, SUMS, ...ROUTER_PACKAGES.flatMap((p) => p.files)]);

export function routerFileHref(file: string): string {
  return `/download/${ROUTER_RELEASE}/${file}`;
}

export const ROUTER_SUMS_HREF = routerFileHref(SUMS);

/** What a person runs on the router, to install Kovra and to update it. */
export const ROUTER_INSTALL_COMMAND = "wget -O /tmp/kovra.sh https://kovravpn.com/router/install.sh && sh /tmp/kovra.sh";

/** The address of a published file of the router's release, or null for anything that is not one. O(1). */
export function routerReleaseUrl(release: string, file: string): string | null {
  if (release !== ROUTER_RELEASE || !ROUTER_FILE_NAMES.has(file)) return null;
  return `${RELEASE_FILES}/${ROUTER_RELEASE}/${file}`;
}

/** Where /router/install.sh leads: the installer of the current release. */
export const ROUTER_INSTALLER_URL = `${RELEASE_FILES}/${ROUTER_RELEASE}/${INSTALLER}`;
