# API shared primitives

Cross-feature HTTP, database, validation and error primitives for `apps/api`.

## Owns / Does not own

- Owns the global error envelope, request logging, auth guard helpers,
  validation factory, pagination shape and database transaction service.
- Does not own feature business rules or feature-specific queries.
- Does not know about Next.js BFFs beyond generic proxy-facing primitives.

## Shape

One concept per file. Add a file here only when at least two features need the
same primitive or the framework requires a global boundary.

## Current modules

| Module                      | Use it for                                            |
| --------------------------- | ----------------------------------------------------- |
| `app-exception.filter.ts`   | map every failure to the API error envelope           |
| `current-user.decorator.ts` | read the authenticated principal in controllers       |
| `database-errors.ts`        | classify Postgres/Drizzle constraint failures         |
| `database.service.ts`       | share one pool and join cross-repository transactions |
| `errors.ts`                 | create `AppError` with canonical error codes          |
| `pagination.ts`             | build consistent page metadata                        |
| `public.decorator.ts`       | mark routes excluded from the global JWT guard        |
| `request-log.middleware.ts` | emit one structured request log line and request id   |
| `roles.decorator.ts`        | declare required roles on controllers/routes          |
| `roles.guard.ts`            | enforce those declared roles                          |
| `validation.ts`             | validate request DTOs explicitly under tsx            |

## Invariants and gotchas

- `AppExceptionFilter` owns `{ error: { code, message } }` for every failure.
- `validate(Dto)` is required because tsx emits no decorator metadata.
- `DatabaseService.transaction` is the only transaction join mechanism.
- Pagination metadata comes from `buildPageMeta`, not hand-written math.

## Verification

Covered by `bun run --filter @lean/api test`; add focused tests when a shared
primitive gains branching behavior.
