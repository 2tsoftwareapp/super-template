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
- HTTP flow tests in `test/` boot the real HTTP surface with in-memory repositories.
- `test/build.e2e.spec.ts` probes the compiled entry under Node before configuration I/O.

## Invariants and gotchas

- Controllers validate DTOs and delegate; services own behavior; repositories
  own queries.
- Multi-write flows run in `DatabaseService.transaction`.
- Expected failures use `AppError`; never expose raw infrastructure errors.
- Keep `@nestjs/swagger` external to the CommonJS bundle: its ESM helpers use
  `import.meta.url` for `createRequire` and asset lookup. Load it only inside the
  non-production docs guard so the bundle-only production image needs no Swagger dependency.
- Registration can be disabled with `ALLOW_REGISTRATION`, but admin-created
  users still work.

## Verification

`bun run --filter @lean/api typecheck` and `bun run --filter @lean/api test`.
