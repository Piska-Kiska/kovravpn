// src/lib/release-file.ts
//
// Where a file of a GitHub release really lies. The downloader of OpenWrt 24.10
// (uclient-fetch, its wget) hangs on a long header line, and github.com answers
// a download with one of 4203 bytes (seen on 01.01.2027): the router waits until
// the time is up. OpenWrt 25.12 reads it. So the site asks GitHub itself and
// sends the router straight to the file, whose headers are short.

import { NextResponse } from "next/server";
import { fetchWithTimeout } from "./fetch-timeout";

/** The hosts GitHub keeps release files on. A redirect to any other is not followed. */
const FILE_HOSTS: ReadonlySet<string> = new Set(["release-assets.githubusercontent.com", "objects.githubusercontent.com"]);

const ASK_TIMEOUT_MS = 4000;

/**
 * The address is signed for five minutes and GitHub hands out the same one for
 * a while, so it is kept only to take the edge off a burst of requests.
 */
const DIRECT_CACHE = "public, max-age=0, s-maxage=5";

/** The file's own address behind GitHub's link to it, or null when GitHub did not name one. */
export async function directFileUrl(releaseUrl: string): Promise<string | null> {
  try {
    const res = await fetchWithTimeout(releaseUrl, { redirect: "manual", cache: "no-store", timeoutMs: ASK_TIMEOUT_MS });
    const location = res.headers.get("location");
    if (location !== null) {
      const url = new URL(location, releaseUrl);
      if (url.protocol === "https:" && FILE_HOSTS.has(url.host)) return url.href;
    }
    console.error(JSON.stringify({ at: "release-file", error: "no file address", status: res.status, file: releaseUrl }));
  } catch (err) {
    console.error(JSON.stringify({ at: "release-file", error: err instanceof Error ? err.name : "unknown", file: releaseUrl }));
  }
  return null;
}

/**
 * Sends a router to the file of a release. When GitHub did not say where the
 * file lies, its link is given as it is: other downloaders follow it.
 */
export async function redirectToReleaseFile(releaseUrl: string): Promise<NextResponse> {
  const direct = await directFileUrl(releaseUrl);
  return NextResponse.redirect(direct ?? releaseUrl, {
    status: 302,
    headers: { "Cache-Control": direct === null ? "no-store" : DIRECT_CACHE },
  });
}
