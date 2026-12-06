# Web app

Public/user-facing Next.js surface plus its cookie-authenticated BFF routes.

## Owns / Does not own

- Owns web pages, feature screens, browser interaction and `/api/*` route
  forwarding for this app.
- Does not own business rules, database access or authorization decisions.
- Does not share app-local components with admin; shared presentational pieces
  belong to `@lean/ui` only after a second consumer exists.

## Shape

- `app/` contains route entries grouped by surface type plus thin BFF route handlers.
- `components/<feature>/` contains screens, forms and feature containers.
- `lib/` contains concept-named server config/utilities such as origin checks.

## Invariants and gotchas

- Browser code calls only this app's `/api/*` routes, never the backend origin.
- Interactive pages are thin entries; screens orchestrate hooks and actions.
- `WEB_ORIGIN` must exactly match the browser origin or writes fail with 403.
- `SESSION_COOKIE_PREFIX` is fixed in `next.config.ts` so web/admin cookies do
  not overwrite each other on localhost.

## Verification

`bun run --filter @lean/web typecheck`, `bun run --filter @lean/web build`, and
the web specs in `bun run uat`.
