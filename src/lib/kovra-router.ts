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

/** A new release changes this line and adds the version before it to PAST_VERSIONS. */
export const ROUTER_VERSION = "0.1.1";

/**
 * Versions published before. An installer fetches the files of its own version,
 * so one that a person has already downloaded must still find them.
 */
const PAST_VERSIONS: readonly string[] = ["0.1.0"];

/** The release's tag and the folder of its files in /download. */
const releaseOf = (version: string): string => `router-v${version}`;
const ROUTER_RELEASE = releaseOf(ROUTER_VERSION);
const INSTALLER = "install.sh";
const SUMS = "SHA256SUMS";

export type RouterSystem = "24.10" | "25.12";

interface RouterPackages {
  readonly system: RouterSystem;
  readonly files: readonly string[];
}

/** The packages by the system they are made for: `.ipk` for opkg, `.apk` for apk. */
function packagesOf(version: string): readonly RouterPackages[] {
  return [
    {
      system: "24.10",
      files: [`kovra-router_${version}-r1_aarch64.ipk`, `kovra-router_${version}-r1_x86_64.ipk`, `luci-app-kovra_${version}-r1_all.ipk`],
    },
    {
      system: "25.12",
      files: [`kovra-router-${version}-r1_aarch64.apk`, `kovra-router-${version}-r1_x86_64.apk`, `luci-app-kovra-${version}-r1_all.apk`],
    },
  ];
}

/** The packages of the current release. */
export const ROUTER_PACKAGES: readonly RouterPackages[] = packagesOf(ROUTER_VERSION);

/** The files of every published release, by its tag. */
const RELEASED_FILES: ReadonlyMap<string, ReadonlySet<string>> = new Map(
  [ROUTER_VERSION, ...PAST_VERSIONS].map((version) => [releaseOf(version), new Set([INSTALLER, SUMS, ...packagesOf(version).flatMap((p) => p.files)])]),
);

export function routerFileHref(file: string): string {
  return `/download/${ROUTER_RELEASE}/${file}`;
}

export const ROUTER_SUMS_HREF = routerFileHref(SUMS);

/** What a person runs on the router before paying: its system, processor and free space. */
export const ROUTER_CHECK_COMMAND = "grep RELEASE /etc/openwrt_release; uname -m; df -h /";

/** What a person runs on the router, to install Kovra and to update it. */
export const ROUTER_INSTALL_COMMAND = "wget -O /tmp/kovra.sh https://kovravpn.com/router/install.sh && sh /tmp/kovra.sh";

/** The address of a file of a published router release, or null for anything that is not one. O(1). */
export function routerReleaseUrl(release: string, file: string): string | null {
  if (!RELEASED_FILES.get(release)?.has(file)) return null;
  return `${RELEASE_FILES}/${release}/${file}`;
}

/** Where /router/install.sh leads: the installer of the current release. */
export const ROUTER_INSTALLER_URL = `${RELEASE_FILES}/${ROUTER_RELEASE}/${INSTALLER}`;
