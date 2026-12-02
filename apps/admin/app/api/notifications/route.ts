import type { NextRequest } from "next/server";

import { NextResponse } from "next/server";

import { badOrigin, proxyWithSession } from "@lean/next-bff";

import { isSameOrigin } from "@/lib/is-same-origin";

export async function GET(request: NextRequest): Promise<NextResponse> {
  return proxyWithSession(request, `/notifications${request.nextUrl.search}`);
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!isSameOrigin(request)) {
    return badOrigin();
  }

  return proxyWithSession(request, "/notifications", {
    method: "POST",
    body: await request.text(),
  });
}
