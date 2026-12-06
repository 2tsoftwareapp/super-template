# API HTTP e2e tests

HTTP-surface tests for the NestJS API using in-memory feature repositories.

## Owns / Does not own

- Owns route, validation, authorization, response-envelope and cross-module
  behavior coverage.
- Does not test Postgres query correctness; repository/database behavior needs
  real database coverage elsewhere.
- Does not duplicate unit tests for pure branching that has no HTTP meaning.

## Shape

- `support.ts` boots the app and provides in-memory repository replacements.
- `<area>.e2e.spec.ts` groups one API area.

## Invariants and gotchas

- Test both success and expected failure paths.
- In-memory repositories must preserve the important contract of the real one,
  especially uniqueness/ownership behavior under test.
- Set required env in `support.ts` before importing modules that parse config.

## Verification

`bun run --filter @lean/api test`.
