/** Shared UAT targets; override via env for other environments. */
export const WEB = process.env.UAT_WEB_URL ?? "http://localhost:3000";
export const ADMIN = process.env.UAT_ADMIN_URL ?? "http://localhost:3002";
export const API = process.env.UAT_API_URL ?? "http://localhost:3001/api/v1";

export const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@example.local";
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "ChangeMe123!";

export const uniqueEmail = (): string =>
  `uat-${Date.now()}-${Math.floor(Math.random() * 1e4)}@example.local`;
