# @lean/config

Environment schemas and parsing shared by server processes.

## Owns / Does not own

- Owns zod schemas for API, worker and mail environment.
- Owns boot-time validation errors and small env-derived parsers such as TTLs.
- Does not own Next.js/BFF runtime config modules or browser public config.

## Shape

`src/index.ts` is the complete public surface for now; split only when another
env family becomes independently useful.

## Invariants and gotchas

- Parse once at process boot; feature code receives typed config.
- Boolean env strings are schema-transformed, never truthiness-checked.
- Every operational variable also belongs in `.env.example` and the
  configuration guide.

## Verification

`bun run --filter @lean/config typecheck`.
