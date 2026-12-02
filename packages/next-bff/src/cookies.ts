import type { NextResponse } from "next/server";

import { ttlToSeconds } from "@lean/config";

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
  response.cookies.set("access_token", tokens.accessToken, {
    ...BASE,
    maxAge: ttlToSeconds(process.env.JWT_ACCESS_TTL, "15m"),
  });
  response.cookies.set("refresh_token", tokens.refreshToken, {
    ...BASE,
    maxAge: ttlToSeconds(process.env.JWT_REFRESH_TTL, "30d"),
  });
}

export function clearSessionCookies(response: NextResponse): void {
  for (const name of ["access_token", "refresh_token"]) {
    response.cookies.set(name, "", { ...BASE, maxAge: 0 });
  }
}
