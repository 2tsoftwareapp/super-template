# Browser UAT

Playwright end-to-end tests against the real web/admin/API/worker stack.

## Owns / Does not own

- Owns user-visible regression coverage across browser surfaces.
- Does not replace API e2e tests or unit tests for branching logic.
- Does not seed or migrate the database; the local stack must already be up.

## Shape

- `env.ts` contains target URLs and seeded credentials.
- `helpers.ts` contains reusable sign-in/user creation helpers.
- `<area>.spec.ts` is one user-visible area or flow family.

## Invariants and gotchas

- Assert visible behavior and stable labels, not implementation classes.
- Destructive flows create their own data and clean it up where possible.
- Tests may run in parallel, so never depend on another spec's rows.
- Theme tests may assert computed token behavior because tokens are the subject.

## Verification

Start Postgres, API, web, admin and worker, then run `bun run uat`.
