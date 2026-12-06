# API app

NestJS HTTP API: authentication, authorization, business rules and persistence
for the template.

## Owns / Does not own

- Owns request validation, response envelopes, domain behavior and repository
  transactions.
- Owns the canonical authorization decision for every protected route.
- Does not own browser transport, cookie rotation or same-origin checks; those
  belong to the Next.js BFFs.
- Does not execute queued jobs or speak SMTP; `apps/worker` does.

## Shape

- `src/modules/<feature>/` is one backend feature.
- `src/shared/` holds cross-feature primitives only.
- `test/*.e2e.spec.ts` boots the real HTTP surface with in-memory repositories.

## Invariants and gotchas

- Controllers validate DTOs and delegate; services own behavior; repositories
  own queries.
- Multi-write flows run in `DatabaseService.transaction`.
- Expected failures use `AppError`; never expose raw infrastructure errors.
- Registration can be disabled with `ALLOW_REGISTRATION`, but admin-created
  users still work.

## Verification

`bun run --filter @lean/api typecheck` and `bun run --filter @lean/api test`.
