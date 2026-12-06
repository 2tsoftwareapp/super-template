# Admin app lib

Server-only config and utilities shared by admin routes/proxy.

## Owns / Does not own

- Owns concept-named server config modules and small pure utilities for this
  app.
- Does not own React components, browser state or endpoint behavior.
- Does not become a catch-all `utils` folder; every file is concept-named.

## Shape

One concept-named module per file; no index barrel is required.

## Current modules

| Module                   | Use it for                                         |
| ------------------------ | -------------------------------------------------- |
| `admin-origin-config.ts` | the exact browser origin accepted for admin writes |
| `is-same-origin.ts`      | same-origin mutation checks in routes/proxy        |

## Invariants and gotchas

- Origin comparison is exact; localhost and 127.0.0.1 are different origins.
- Missing or foreign origins on cookie-authenticated writes must fail closed.

## Verification

`bun run --filter @lean/admin typecheck` plus same-origin auth mutation UAT.
