import type { NextResponse } from "next/server";

import { ttlToSeconds } from "@lean/config";

/**
 * Cookie names carry a per-app prefix (`SESSION_COOKIE_PREFIX`) so two apps on
 * the same host — web and admin both on localhost in dev — never share a session.
 */
const PREFIX = process.env.SESSION_COOKIE_PREFIX ?? "";

export const ACCESS_COOKIE = `${PREFIX}access_token`;
export const REFRESH_COOKIE = `${PREFIX}refresh_token`;

const BASE = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export function setSessionCookies(
  response: NextResponse,
  tokens: { accessToken: string; refreshToken: string },
): void {
  response.cookies.set(ACCESS_COOKIE, tokens.accessToken, {
    ...BASE,
    maxAge: ttlToSeconds(process.env.JWT_ACCESS_TTL, "15m"),
  });
  response.cookies.set(REFRESH_COOKIE, tokens.refreshToken, {
    ...BASE,
    maxAge: ttlToSeconds(process.env.JWT_REFRESH_TTL, "30d"),
  });
}

export function clearSessionCookies(response: NextResponse): void {
  for (const name of [ACCESS_COOKIE, REFRESH_COOKIE]) {
    response.cookies.set(name, "", { ...BASE, maxAge: 0 });
  }
}
