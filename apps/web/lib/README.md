# Web app lib

Server-only config and utilities shared by web routes/proxy.

## Owns / Does not own

- Owns concept-named server config modules and small pure utilities for this
  app.
- Does not own React components, browser state or endpoint behavior.
- Does not become a catch-all `utils` folder; every file is concept-named.

## Shape

- `admin-url-config.ts` reads the server-rendered admin destination.
- `web-origin-config.ts` owns the exact accepted browser origin.
- `is-same-origin.ts` applies that origin to mutation requests.

## Invariants and gotchas

- `ADMIN_URL` is not `NEXT_PUBLIC_*` because only server rendering uses it.
- Origin comparison is exact; localhost and 127.0.0.1 are different origins.

## Verification

`bun run --filter @lean/web typecheck` plus same-origin auth mutation UAT.
