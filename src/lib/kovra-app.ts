// src/lib/kovra-app.ts
//
// Our own app: which file or store serves which system. The /apps page and the
// cabinet's "Get the app" card list the builds from here, and
// /download/v<version>/<file> (src/app/download/[version]/[file]/route.ts)
// sends a visitor on to the file, so a link on a page stays the same wherever
// the files are kept.
//
// Plain data with no I/O and no imports: tests load it under type stripping.

/** The version of the computers' files. A new release changes this line. */
export const APP_VERSION = "0.3.46";

/** Where the files are kept: the releases of this site's own repository. */
export const RELEASE_FILES = "https://github.com/Piska-Kiska/kovravpn/releases/download";

/** Apple's public invitation to the test builds for iPhone and iPad. */
export const TESTFLIGHT_URL = "https://testflight.apple.com/join/n58An6g7";

export type AppSystem = "iphone" | "mac" | "windows" | "linux" | "android";

export type AppBuildId =
  | "iphone"
  | "mac-arm"
  | "mac-intel"
  | "win-x64"
  | "win-arm"
  | "linux-deb"
  | "linux-appimage";

export interface AppBuild {
  readonly id: AppBuildId;
  readonly system: AppSystem;
  /** The file's name in the release, or null where a store serves the build. */
  readonly file: string | null;
  readonly href: string;
}

function fileBuild(id: AppBuildId, system: AppSystem, suffix: string): AppBuild {
  const file = `Kovra_${APP_VERSION}_${suffix}`;
  return { id, system, file, href: `/download/v${APP_VERSION}/${file}` };
}

export const APP_BUILDS: readonly AppBuild[] = [
  { id: "iphone", system: "iphone", file: null, href: TESTFLIGHT_URL },
  fileBuild("mac-arm", "mac", "aarch64.dmg"),
  fileBuild("mac-intel", "mac", "x64.dmg"),
  fileBuild("win-x64", "windows", "x64-setup.exe"),
  fileBuild("win-arm", "windows", "arm64-setup.exe"),
  fileBuild("linux-deb", "linux", "amd64.deb"),
  fileBuild("linux-appimage", "linux", "amd64.AppImage"),
];

/** The checksums of every file of the release. */
export const APP_SUMS_HREF = `/download/v${APP_VERSION}/SHA256SUMS.txt`;

const RELEASE_FILE_NAMES: ReadonlySet<string> = new Set([
  "SHA256SUMS.txt",
  "LGPL-SOURCES-linux-appimage.txt",
  ...APP_BUILDS.flatMap((b) => (b.file === null ? [] : [b.file])),
]);

/**
 * The address of a published file, or null for anything that is not one: the
 * route only ever redirects to a name of this list. O(1).
 */
export function releaseFileUrl(version: string, file: string): string | null {
  if (version !== `v${APP_VERSION}` || !RELEASE_FILE_NAMES.has(file)) return null;
  return `${RELEASE_FILES}/app-v${APP_VERSION}/${file}`;
}

/**
 * The visitor's system, or null when it is none of ours. `touchPoints` is
 * navigator.maxTouchPoints: an iPad names itself a Mac, and no Mac has a
 * touch screen.
 */
export function appSystem(ua: string, touchPoints = 0): AppSystem | null {
  if (/iPhone|iPad|iPod/i.test(ua)) return "iphone";
  if (/Android/i.test(ua)) return "android";
  if (/Windows/i.test(ua)) return "windows";
  if (/Macintosh|Mac OS X/i.test(ua)) return touchPoints > 1 ? "iphone" : "mac";
  if (/Linux|X11/i.test(ua) && !/SmartTV|SMART-TV|Tizen|Web0S|webOS|HbbTV|NetCast/i.test(ua)) return "linux";
  return null;
}

export interface AppGroup {
  readonly system: Exclude<AppSystem, "android">;
  readonly builds: readonly AppBuild[];
}

/** The builds by system, the visitor's own system first. O(n). */
export function appGroups(system: AppSystem | null): AppGroup[] {
  const groups = (["iphone", "mac", "windows", "linux"] as const).map((s) => ({
    system: s,
    builds: APP_BUILDS.filter((b) => b.system === s),
  }));
  return [...groups.filter((g) => g.system === system), ...groups.filter((g) => g.system !== system)];
}
