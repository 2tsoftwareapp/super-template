# Stats feature

Aggregated overview counts for the admin dashboard.

## Owns / Does not own

- Owns composition of existing feature counts into one overview response.
- Does not own new counting semantics or direct table queries.

## Shape

`stats.service.ts` calls the public services of users, files, notifications and
jobs with first-page queries and reads their metadata.

## Invariants and gotchas

- This feature deliberately uses other feature services instead of importing
  their repositories.
- Counts are eventually consistent with one another; the dashboard is an
  overview, not a transactional report.

## Verification

`stats.e2e.spec.ts` covers the response shape and authorization.
