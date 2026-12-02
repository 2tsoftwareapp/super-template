import type { NextRequest } from "next/server";

import { NextResponse } from "next/server";
import { ACCESS_COOKIE, REFRESH_COOKIE } from "@lean/next-bff";

/** Signed-out visitors of /account go to /login; the API still checks every request. */
export function proxy(request: NextRequest): NextResponse {
  const hasSession = request.cookies.has(ACCESS_COOKIE) || request.cookies.has(REFRESH_COOKIE);

  return hasSession ? NextResponse.next() : NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  matcher: ["/account", "/files", "/notifications"],
};
