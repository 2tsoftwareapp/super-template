# Web and admin

Both apps use Next.js 16, React 19, Tailwind CSS v4 and
[shadcn/ui](https://ui.shadcn.com) (`new-york` style, `neutral` base colour,
CSS variables). The typeface is Be Vietnam Pro (latin + vietnamese subsets),
self-hosted by `next/font` in each app's layout — no runtime font CDN.
The kit both apps share lives once in `packages/ui` (`@lean/ui`): the full
shadcn primitive set in `src/ui/` (dialog, dropdown-menu, sidebar, form,
chart…) plus hand-written composites at `src/` root (`FilesTable`,
`NotificationsList`, `Pager`, `ConfirmButton`, `PageHeader`, `ThemeToggle`…).
Every app imports tokens via `@lean/ui/globals.css` and scans the package via
`@source` — see the [Design system](../design-system/) section for the full
catalog. Components are imported from exact subpaths such as
`@lean/ui/primitives/button` or `@lean/ui/page-header`; the root barrel is a
compatibility surface and app code is linted against using it, so pages only
bundle what they render. Components only one app uses stay in that app's
`components/`.

Dark mode is a `.dark` class on `<html>`: an inline script in each layout
applies the stored choice before first paint, and `ThemeToggle` persists it
to `localStorage`. Both apps respect `prefers-reduced-motion`.

Add a component with the shadcn CLI inside `packages/ui`:

```bash
cd packages/ui
bunx shadcn@latest add dropdown-menu
```

Details: [Adding components](../design-system/adding-components).

## Web (`apps/web`, port 3000)

| Page               | What it does                                                |
| ------------------ | ----------------------------------------------------------- |
| `/`                | landing page                                                |
| `/register`        | sign up, then straight to `/account`                        |
| `/login`           | sign in; links to forgot password and sign up               |
| `/forgot-password` | asks for an email; the reset link arrives by mail           |
| `/reset-password`  | reads `?token=` from the mail link and sets a new password  |
| `/files`           | upload, download and delete your own files (signed-in only) |
| `/notifications`   | your inbox: unread highlight, mark read, mark all read      |
| `/account`         | profile name, password change, sign out (signed-in only)    |

`proxy.ts` sends signed-out visitors of `/account`, `/files` and
`/notifications` to `/login?next=<original-path>` and the login form returns
there after sign-in. It only checks that a session cookie exists; the API
still authorizes every call.

|                  Register                  |                     Forgot password                      |
| :----------------------------------------: | :------------------------------------------------------: |
| ![Register](/screenshots/web-register.png) | ![Forgot password](/screenshots/web-forgot-password.png) |

## Admin (`apps/admin`, port 3002)

| Page             | What it does                                                                    |
| ---------------- | ------------------------------------------------------------------------------- |
| `/login`         | sign-in; every console call needs the `ADMIN` role (others get 403)             |
| `/`              | dashboard: links to every section                                               |
| `/users`         | search, paginate, create (with role), edit, block, delete (with confirmation)   |
| `/files`         | every upload: upload, download or delete                                        |
| `/jobs`          | auto-refreshing queue by status, enqueue typed payloads, inspect payload/result |
| `/notifications` | compose to any user; your own inbox with mark read / mark all read              |
| `/account`       | change your own password                                                        |

![Admin dashboard](/screenshots/admin-dashboard.png)

## The BFF (`packages/next-bff`)

The browser only talks to each app's own route handlers under `app/api/`.
They forward to the API with the access token from an `httpOnly` cookie. The
shared package holds everything both apps need:

| Export                                                  | Use it in             | Does                                                              |
| ------------------------------------------------------- | --------------------- | ----------------------------------------------------------------- |
| `proxyWithSession(req, path, init)`                     | route handlers        | forwards with the access token; on 401 refreshes once and retries |
| `downloadWithSession(req, path)`                        | route handlers        | streams binary responses (file downloads)                         |
| `startSession(req, path, requiredRole?)`                | login/register routes | calls the API and sets both cookies; rejects other roles with 403 |
| `forwardPublic(req, path)`                              | forgot/reset routes   | forwards a public call without cookies                            |
| `endSession(req)`                                       | logout route          | revokes the refresh token and clears cookies                      |
| `isSameOrigin`, `badOrigin`                             | every write           | CSRF guard on cookie-authenticated mutations                      |
| `sessionFetch`, `sendJson`, `errorMessage` (`/client`)  | client components     | fetch a BFF route; retry once after a lost concurrent refresh     |
| `postJson` (`/client`)                                  | forms                 | JSON mutation; resolves to the error message or null on success   |
| `useApiResource` (`/resource`)                          | client lists/details  | aborts stale loads, catches network failures, validates with zod  |
| response schemas (`/contracts`)                         | client loaders        | runtime contracts for users, files, jobs, notifications and stats |
| `createSecurityContext`, `secureNext`, `secureResponse` | `proxy.ts`            | per-request CSP nonce and response header                         |

Behaviour worth knowing:

- Cookie names are namespaced per app (`web_` / `admin_`, set through
  `SESSION_COOKIE_PREFIX` in each `next.config.ts`). Cookies are scoped to
  the host, not the port, so without the prefix both apps on `localhost`
  would share one jar and a user session would leak into the admin console.
- The admin login route passes `requiredRole: "ADMIN"`: a correct password
  for a non-admin account answers 403 instead of issuing a session that
  cannot call anything. The admin `proxy.ts` also reads the role claim and
  clears a foreign session instead of loading pages that all fail.
- Cookie lifetimes follow `JWT_ACCESS_TTL` and `JWT_REFRESH_TTL`.
- Concurrent refreshes in one server process share one request; a request that
  still loses the race (`AUTH_SESSION_ROTATED`) is retried by `sessionFetch`.
- A non-JSON upstream response becomes a 502 instead of a crash.
- `proxy.ts` also applies a per-request nonce Content-Security-Policy. Next
  reads the forwarded nonce and applies it to its own scripts; the theme
  bootstrap script uses the same nonce. `next.config.ts` adds the static
  baseline (`nosniff`, frame denial, referrer policy, permissions policy,
  HSTS).

### Expose an API route to the browser

```ts
// apps/web/app/api/notes/route.ts
import type { NextRequest, NextResponse } from "next/server";
import { badOrigin, proxyWithSession } from "@lean/next-bff";
import { isSameOrigin } from "@/lib/is-same-origin";

export async function GET(request: NextRequest): Promise<NextResponse> {
  return proxyWithSession(request, "/notes");
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!isSameOrigin(request)) return badOrigin();
  return proxyWithSession(request, "/notes", { method: "POST", body: await request.text() });
}
```

Every `POST`, `PATCH` and `DELETE` handler checks the origin first.
The full walk-through is in [Add a feature](./add-a-feature).
