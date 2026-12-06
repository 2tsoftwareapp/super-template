# Admin app router

Route entries and BFF transport for the authenticated admin console.

## Owns / Does not own

- Owns URL composition, route grouping, page wiring and thin `/api/*` handlers.
- Does not own feature orchestration; `components/<feature>/` does.
- Does not own business logic or final authorization; the API does.

## Shape

- `(auth)/` contains the bare login flow; its layout centers the credential card.
- `(console)/` contains dashboard, account, files, jobs, notifications,
  showcase and users.
- `(console)/layout.tsx` owns the sidebar shell and console `<main>` for authenticated console pages.
- `(console)/[...not-found]` routes unknown console URLs into the shell-local not-found state.
- `api/` contains BFF route handlers and stays outside visual route groups.

## Invariants and gotchas

- Route group parentheses organize code without changing URLs.
- Console chrome belongs to `(console)/layout.tsx`; do not reintroduce pathname
  checks in `AppShell` to hide it on auth pages.
- A page is a thin entry that renders a feature screen.
- Exactly one `<main>` exists in the rendered page; screens render feature content inside it.
- Group `loading.tsx`/`error.tsx` files preserve surface chrome; root `error.tsx` and `not-found.tsx` are fallbacks.

## Verification

`bun run --filter @lean/admin typecheck`, `bun run --filter @lean/admin build`,
and admin UAT.
