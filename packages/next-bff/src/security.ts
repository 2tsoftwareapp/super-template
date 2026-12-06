import type { NextRequest } from "next/server";

import { NextResponse } from "next/server";

import { allowUnsafeEval } from "./security-config";

export interface SecurityContext {
  csp: string;
  requestHeaders: Headers;
}

function contentSecurityPolicy(nonce: string): string {
  const devEval = allowUnsafeEval ? " 'unsafe-eval'" : "";

  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${devEval}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

/** Per-request CSP nonce; the request headers carry it into Next's renderer. */
export function createSecurityContext(request: NextRequest): SecurityContext {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = contentSecurityPolicy(nonce);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("content-security-policy", csp);

  return { csp, requestHeaders };
}

export function secureResponse(response: NextResponse, security: SecurityContext): NextResponse {
  response.headers.set("content-security-policy", security.csp);
  return response;
}

/** Continue the request with the nonce visible to server components and CSP on the response. */
export function secureNext(
  request: NextRequest,
  security = createSecurityContext(request),
): NextResponse {
  return secureResponse(
    NextResponse.next({ request: { headers: security.requestHeaders } }),
    security,
  );
}
