# Web app lib

Server-only config and utilities shared by web routes/proxy.

## Owns / Does not own

- Owns concept-named server config modules and small pure utilities for this
  app.
- Does not own React components, browser state or endpoint behavior.
- Does not become a catch-all `utils` folder; every file is concept-named.

## Shape

One concept-named module per file; no index barrel is required.

## Current modules

| Module                 | Use it for                                       |
| ---------------------- | ------------------------------------------------ |
| `admin-url-config.ts`  | server-rendered destination of the admin app     |
| `web-origin-config.ts` | the exact browser origin accepted for web writes |
| `is-same-origin.ts`    | same-origin mutation checks in routes/proxy      |

## Invariants and gotchas

- `ADMIN_URL` is not `NEXT_PUBLIC_*` because only server rendering uses it.
- Origin comparison is exact; localhost and 127.0.0.1 are different origins.

## Verification

`bun run --filter @lean/web typecheck` plus same-origin auth mutation UAT.
