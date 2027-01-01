// src/app/router/install.sh/route.ts
//
// GET /router/install.sh: the installer of the current router release, by
// redirect. The command people copy names this address, so it stays the same
// from version to version.
import { NextResponse } from "next/server";
import { ROUTER_INSTALLER_URL } from "@/lib/kovra-router";

export function GET(): NextResponse {
  return NextResponse.redirect(ROUTER_INSTALLER_URL, { status: 302, headers: { "Cache-Control": "public, max-age=300" } });
}
