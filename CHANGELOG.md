# Changelog

All notable changes to this template are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
This project does not version releases; `main` is the template.

## [Unreleased]

### Added

- Full shadcn kit: 53 primitives generated into `packages/ui/src/ui/`,
  token source-of-truth in `packages/ui/src/globals.css`, `shadcn add` works
  from `packages/ui/components.json`.
- Admin console rebuilt to the sidebar/breadcrumb/user-menu pattern: KPI
  dashboard, searchable/filterable tables, dropdown row actions, dialogs,
  job detail Sheet, status Tabs.
- `POST /api/v1/jobs/:id/retry` — a FAILED job re-queues with a fresh attempt
  budget; other statuses answer `409 JOB_NOT_RETRYABLE`.
- Swagger UI at `/api/docs` (spec: `/api/docs-json`).
- Playwright UAT suite (`bun run uat`): theme tokens, auth flows, admin
  console — throttle-aware login retries.
- `bun run setup` (env + install + bootstrap) and `bun run demo`
  (bootstrap + showcase seed + dev servers).
- Bilingual docs (EN + VI) with a Design System section and local search.

### Fixed

- Root `html` element now paints `bg-background` so translucent body
  backgrounds blend correctly in dark mode.
