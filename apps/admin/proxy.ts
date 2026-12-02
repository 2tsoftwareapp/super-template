import type { NextRequest } from "next/server";

import { NextResponse } from "next/server";

import { ACCESS_COOKIE, REFRESH_COOKIE, clearSessionCookies } from "@lean/next-bff";

/** Reads the JWT payload without verifying — this is only a UX gate; the API verifies every call. */
function roleOf(token: string): string | null {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()) as {
      role?: string;
    };
    return payload.role ?? null;
  } catch {
    return null;
  }
}

export function proxy(request: NextRequest): NextResponse {
  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  const hasSession = access !== undefined || request.cookies.has(REFRESH_COOKIE);

  if (!hasSession && request.nextUrl.pathname !== "/login") {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // A signed-in non-admin (e.g. a web user on the same host) is sent back to
  // login with the foreign session cleared, instead of loading pages that all 403.
  if (access && roleOf(access) !== "ADMIN" && request.nextUrl.pathname !== "/login") {
    const response = NextResponse.redirect(new URL("/login", request.url));
    clearSessionCookies(response);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/users", "/users/:path*", "/jobs", "/notifications", "/files", "/account"],
};
