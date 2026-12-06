import type { NextResponse } from "next/server";

import {
  accessCookieTtlSeconds,
  refreshCookieTtlSeconds,
  secureSessionCookies,
  sessionCookiePrefix,
} from "./session-config";

/**
 * Cookie names carry a per-app prefix (`SESSION_COOKIE_PREFIX`) so two apps on
 * the same host — web and admin both on localhost in dev — never share a session.
 */
export const ACCESS_COOKIE = `${sessionCookiePrefix}access_token`;
export const REFRESH_COOKIE = `${sessionCookiePrefix}refresh_token`;

const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: secureSessionCookies,
  path: "/",
};

export function setSessionCookies(
  response: NextResponse,
  tokens: { accessToken: string; refreshToken: string },
): void {
  response.cookies.set(ACCESS_COOKIE, tokens.accessToken, {
    ...BASE_COOKIE_OPTIONS,
    maxAge: accessCookieTtlSeconds,
  });
  response.cookies.set(REFRESH_COOKIE, tokens.refreshToken, {
    ...BASE_COOKIE_OPTIONS,
    maxAge: refreshCookieTtlSeconds,
  });
}

export function clearSessionCookies(response: NextResponse): void {
  for (const name of [ACCESS_COOKIE, REFRESH_COOKIE]) {
    response.cookies.set(name, "", { ...BASE_COOKIE_OPTIONS, maxAge: 0 });
  }
}
