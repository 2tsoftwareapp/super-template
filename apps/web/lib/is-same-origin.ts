import type { NextRequest } from "next/server";

import { isSameOrigin as matchesOrigin } from "@lean/next-bff";

import { webOrigin } from "./web-origin-config";

/**
 * Exact-origin CSRF check for cookie-authenticated mutations in the web app.
 * Missing or foreign origins fail closed in the shared matcher; use this only
 * from server route handlers or proxy code.
 */
export function isSameOrigin(request: NextRequest): boolean {
  return matchesOrigin(request, webOrigin);
}
