import type { NextRequest } from "next/server";

import { NextResponse } from "next/server";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  createSecurityContext,
  secureNext,
  secureResponse,
} from "@lean/next-bff";

const PROTECTED_PATHS = new Set(["/account", "/files", "/notifications"]);

function loginUrl(request: NextRequest): URL {
  const url = new URL("/login", request.url);
  url.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  return url;
}

/** Signed-out visitors of protected pages go to /login; the API still checks every request. */
export function proxy(request: NextRequest): NextResponse {
  const security = createSecurityContext(request);
  const hasSession = request.cookies.has(ACCESS_COOKIE) || request.cookies.has(REFRESH_COOKIE);

  if (PROTECTED_PATHS.has(request.nextUrl.pathname) && !hasSession) {
    return secureResponse(NextResponse.redirect(loginUrl(request)), security);
  }

  return secureNext(request, security);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
