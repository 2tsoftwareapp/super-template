# Dashboard feature

Operations overview for the admin console.

## Owns / Does not own

- Owns overview composition, stat cards and the small dashboard data hook.
- Does not own the meaning of counts; the API stats endpoint composes feature
  totals.
- Does not own job mutation or detailed queue behavior.

## Shape

- `dashboard-screen.tsx` orchestrates loading/error/reload.
- `use-dashboard.ts` fetches stats and recent failed jobs.
- `stat-card.tsx` and `stats-grid.tsx` are presentational.

## Invariants and gotchas

- Dashboard data is an operational snapshot, not a transactional report.
- Error placement stays inline with retry; no toast is used for initial load.

## Verification

Admin dashboard UAT in `tests/uat/admin.spec.ts`.
