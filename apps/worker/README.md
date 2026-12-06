# Worker app

Background process that claims Postgres jobs and executes their handlers.

## Owns / Does not own

- Owns the worker loop, job handler dispatch, job payload validation and mail
  delivery.
- Does not own the HTTP API or decide which jobs clients may enqueue.
- Does not define the queue claim/update SQL; that lives in `@lean/db`.

## Shape

- `main.ts` is the process loop and shutdown boundary.
- `handlers.ts` maps job type to handler.
- `permanent-job-error.ts` marks failures that retrying cannot fix.

## Invariants and gotchas

- Add a job type in both the API allow-list and `handlers.ts`.
- Handlers must be idempotent because a worker can die after claiming a row.
- SMTP is read lazily so non-mail jobs still run without mail configuration.
- SIGTERM/SIGINT stop new claims while the current batch finishes.

## Verification

`bun run --filter @lean/worker typecheck` and
`bun run --filter @lean/worker test`.
