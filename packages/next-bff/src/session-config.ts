import { ttlToSeconds } from "@lean/config";

/** Per-app prefix keeps web and admin sessions separate when they share one host. */
export const sessionCookiePrefix = process.env.SESSION_COOKIE_PREFIX ?? "";
export const secureSessionCookies = process.env.NODE_ENV === "production";
export const accessCookieTtlSeconds = ttlToSeconds(process.env.JWT_ACCESS_TTL, "15m");
export const refreshCookieTtlSeconds = ttlToSeconds(process.env.JWT_REFRESH_TTL, "30d");
