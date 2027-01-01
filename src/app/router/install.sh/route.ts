// src/app/router/install.sh/route.ts
//
// GET /router/install.sh: the installer of the current router release, by
// redirect. The command people copy names this address, so it stays the same
// from version to version.
import type { NextResponse } from "next/server";
import { ROUTER_INSTALLER_URL } from "@/lib/kovra-router";
import { redirectToReleaseFile } from "@/lib/release-file";

// Without it the address, which lives five minutes, would be taken at build time.
export const dynamic = "force-dynamic";

export function GET(): Promise<NextResponse> {
  return redirectToReleaseFile(ROUTER_INSTALLER_URL);
}
