import type { NextRequest } from "next/server";

import { isSameOrigin as matchesOrigin } from "@lean/next-bff";

import { adminOrigin } from "./admin-origin-config";

export function isSameOrigin(request: NextRequest): boolean {
  return matchesOrigin(request, adminOrigin);
}
