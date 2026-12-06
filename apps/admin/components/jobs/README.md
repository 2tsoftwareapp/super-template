# Jobs feature

Admin queue inspection, enqueueing and retry flows.

## Owns / Does not own

- Owns jobs screen orchestration, filter options, enqueue/retry actions and
  queue-specific presentation.
- Does not own job execution, queue claiming or backoff logic.
- Does not own the backend allow-list for job types.

## Shape

- `jobs-screen.tsx` owns tabs, pagination and mutation outcome placement.
- `use-job-list.ts` owns polling and paged queue loading.
- `job-actions.ts` owns browser mutations.
- `enqueue-job-form.tsx` owns payload JSON validation.
- `jobs-table.tsx` is a view component.

## Invariants and gotchas

- `JOB_STATUS_FILTERS` may contain the empty filter sentinel; the backend
  `JOB_STATUSES` domain list must not.
- The list polls silently so polling does not flicker loading state.
- Retry is only meaningful for failed jobs; backend remains authoritative.

## Verification

`tests/uat/jobs.spec.ts` covers enqueueing and payload inspection.
