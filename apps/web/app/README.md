# Web app router

Route entries and BFF transport for the public/user-facing web surface.

## Owns / Does not own

- Owns URL composition, route grouping, page wiring and thin `/api/*` handlers.
- Does not own feature orchestration; `components/<feature>/` does.
- Does not own business logic or direct backend access from browser components.

## Shape

- `(public)/` contains the unauthenticated landing page.
- `(auth)/` contains login, register, forgot-password and reset-password; its layout centers the credential card.
- `(app)/` contains the signed-in account, files and notifications surfaces; its layout owns the user content `<main>`.
- `api/` contains BFF route handlers and stays outside visual route groups.

## Invariants and gotchas

- Route group parentheses organize code without changing URLs.
- Group by lifecycle/surface type first, then feature inside that group.
- A page is a thin entry that renders a feature screen.
- Add group chrome in the nearest group `layout.tsx`, not pathname conditionals.
- Exactly one `<main>` exists in the rendered page; screens render feature content inside it.
- Group `loading.tsx`/`error.tsx` files preserve surface chrome; root `error.tsx` and `not-found.tsx` are fallbacks.

## Verification

`bun run --filter @lean/web typecheck`, `bun run --filter @lean/web build`, and
web UAT.
