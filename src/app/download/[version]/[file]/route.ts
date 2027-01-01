// src/app/download/[version]/[file]/route.ts
//
// GET /download/v<version>/<file>: a file of our app, and
// /download/router-v<version>/<file>: a file of Kovra for routers, by redirect.
// Only the names src/lib/kovra-app.ts and kovra-router.ts list lead anywhere;
// the rest answer 404.
import { NextResponse } from "next/server";
import { releaseFileUrl } from "@/lib/kovra-app";
import { routerReleaseUrl } from "@/lib/kovra-router";

export async function GET(_req: Request, { params }: { params: Promise<{ version: string; file: string }> }): Promise<NextResponse> {
  const { version, file } = await params;
  const url = releaseFileUrl(version, file) ?? routerReleaseUrl(version, file);
  if (url === null) {
    return new NextResponse("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  }
  return NextResponse.redirect(url, { status: 302, headers: { "Cache-Control": "public, max-age=300" } });
}
