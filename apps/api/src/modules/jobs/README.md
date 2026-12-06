# Jobs feature

Admin-facing queue API for enqueueing, inspecting and retrying jobs.

## Owns / Does not own

- Owns the HTTP surface and input validation for job operations.
- Does not execute jobs; `apps/worker` executes them.
- Does not own atomic claim/update SQL; `@lean/db` does.

## Shape

- `jobs.service.ts` is thin orchestration over queue primitives.
- `jobs.repository.ts` adapts feature calls to `@lean/db` job operations.
- `jobs.dto.ts` owns the enqueue allow-list and list query validation.

## Invariants and gotchas

- Every route is admin-only.
- A new executable type needs both this DTO allow-list and a worker handler.
- Retry only applies to failed jobs and resets their attempt budget.

## Verification

`jobs.e2e.spec.ts` covers authorization, validation, listing and retry.
