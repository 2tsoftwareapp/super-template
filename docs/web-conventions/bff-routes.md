# BFF routes

Every browser request to the backend goes through the owning app's
`app/api/**/route.ts`. The browser never calls `apps/api` directly.

## Route shape

```text
app/api/<resource>/route.ts
app/api/<resource>/[id]/route.ts
app/api/<resource>/[id]/<action>/route.ts
```

Examples:

```text
app/api/files/route.ts
app/api/files/[id]/route.ts
app/api/files/[id]/download/route.ts
app/api/notifications/[id]/read/route.ts
app/api/jobs/[id]/retry/route.ts
```

The BFF path normally mirrors the backend API path after `/api/v1`.

## Required behavior

- Route handlers are thin transport adapters.
- Mutating methods (`POST`, `PATCH`, `PUT`, `DELETE`) check the request origin.
- Authenticated requests use `proxyWithSession`.
- Binary downloads use `downloadWithSession`.
- Login, registration and password-change responses that issue a session use
  `startSession` or the appropriate session helper.
- Do not implement refresh rotation in individual routes.
- Do not expose backend access or refresh tokens in a JSON response.

A typical route has this shape:

```ts
export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!isSameOrigin(request)) return badOrigin();
  return proxyWithSession(request, "/files", {
    method: "POST",
    body: await request.formData(),
  });
}
```

The exact body forwarding depends on the endpoint, but the security shape does
not change.

## Duplication between web and admin

Some thin routes intentionally exist in both apps because each app has its own
cookie prefix and audience. This duplication is acceptable while the routes stay
small. Do not invent a code-generation or inheritance layer to remove a ten-line
route. Extract only when behavior, not just the path, is repeated.
