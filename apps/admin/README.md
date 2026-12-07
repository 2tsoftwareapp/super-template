# Admin app

Administration console Next.js surface plus its cookie-authenticated BFF routes.

## Owns / Does not own

- Owns admin pages, feature screens, tables/forms and `/api/*` route forwarding
  for this app.
- Does not own business rules, database access or final authorization; the API
  enforces admin-only access again.
- Does not own reusable design-system primitives unless both apps consume them.

## Shape

- `app/` contains route entries grouped by surface type plus thin BFF route handlers.
- `components/<feature>/` contains screens, forms, tables, actions and hooks.
- `lib/` contains concept-named server config/utilities.

## Invariants and gotchas

- The proxy is a UX gate only; it reads the JWT role without verifying it.
- Browser code calls only this app's `/api/*` routes.
- Admin inherits the shared neutral light/dark palette from `@lean/ui`; app CSS
  adjusts layout and density without introducing a branded color palette.
- Console pages share `WorkspaceLayout`: global header, `WorkspacePageHeader`
  and footer stay in the viewport; only `workspace-content` scrolls.
- List screens render `WorkspacePagination` into the shared footer. Keep page
  titles, filters and primary actions inside `WorkspacePageHeader`.
- Screens own mutation outcome placement; forms return `string | null` errors.
- `ADMIN_ORIGIN` must exactly match the browser origin or writes fail with 403.

## Verification

`bun run --filter @lean/admin typecheck`, `bun run --filter @lean/admin build`,
and the admin specs in `bun run uat`.
