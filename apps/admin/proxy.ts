import type { NextRequest } from "next/server";

import { NextResponse } from "next/server";

import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  clearSessionCookies,
  createSecurityContext,
  secureNext,
  secureResponse,
} from "@lean/next-bff";

function loginUrl(request: NextRequest): URL {
  const url = new URL("/login", request.url);
  url.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  return url;
}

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
  const security = createSecurityContext(request);
  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  const hasSession = access !== undefined || request.cookies.has(REFRESH_COOKIE);
  const loginPath = request.nextUrl.pathname === "/login";

  if (!hasSession && !loginPath) {
    return secureResponse(NextResponse.redirect(loginUrl(request)), security);
  }

  // A signed-in non-admin (e.g. a web user on the same host) is sent back to
  // login with the foreign session cleared, instead of loading pages that all 403.
  if (access && roleOf(access) !== "ADMIN" && !loginPath) {
    const response = NextResponse.redirect(loginUrl(request));
    clearSessionCookies(response);
    return secureResponse(response, security);
  }

  return secureNext(request, security);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
