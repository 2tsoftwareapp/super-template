import type { NextRequest } from "next/server";

import { NextResponse } from "next/server";

import { badOrigin, proxyWithSession } from "@lean/next-bff";

import { isSameOrigin } from "@/lib/is-same-origin";

export async function GET(request: NextRequest): Promise<NextResponse> {
  return proxyWithSession(request, `/files${request.nextUrl.search}`);
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!isSameOrigin(request)) {
    return badOrigin();
  }

  const contentType = request.headers.get("content-type") ?? "";

  if (!contentType.startsWith("multipart/form-data")) {
    return NextResponse.json(
      { error: { code: "VALIDATION_FAILED", message: "Expected multipart form data" } },
      { status: 400 },
    );
  }

  return proxyWithSession(request, "/files", {
    method: "POST",
    headers: { "content-type": contentType },
    body: await request.arrayBuffer(),
  });
}
