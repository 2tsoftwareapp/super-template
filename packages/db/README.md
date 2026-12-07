# @lean/db

Database schema, migrations, seed scripts and queue primitives.

## Owns / Does not own

- Owns Drizzle table definitions, migration generation artifacts, password
  hashing and atomic job queue operations.
- Does not own feature-specific query composition; API repositories do.
- Does not decide job types or business retry policy beyond queue mechanics.

## Shape

- `src/schema.ts` is the schema source of truth.
- `src/jobs.ts` contains claim/complete/fail/retry primitives.
- `src/migrate.ts`, `src/seed.ts` and `src/seed-demo.ts` are process entry
  points bundled into `dist/`.

## Invariants and gotchas

- Schema changes require a new generated migration; never edit applied ones.
- Job claiming relies on `SKIP LOCKED` and claim timestamps; handlers must be
  idempotent.
- Refresh/reset tokens are stored as hashes, never plaintext.
- Physical names use master/transaction prefixes; see the catalog in
  `docs/CONVENTIONS.md`. Queue SQL interpolates the Drizzle table object.
- The migration regression spec requires `MIGRATION_TEST_DATABASE_URL` pointing
  to an empty disposable database: it creates legacy fixtures and commits them.
  CI supplies a dedicated Postgres service; never point it at an existing database.

## Verification

`bun run --filter @lean/db typecheck`, `bun run --filter @lean/db test`, then
`bun run db:migrate` against local Postgres when schema/migrations changed.
