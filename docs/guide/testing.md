# Testing

Run the checks relevant to the changed surface. The root command does not run
Flutter, browser UAT or the database migration integration test by default.

## Required checks

```bash
bun run check
bun run format:check
bun run build
bun run docs:build
```

`check` runs ESLint, workspace type checks, the Remotion composition type check
and Vitest suites. Run the docs build when documentation changes. Flutter uses
SDK **3.44.6**, matching CI:

```bash
cd apps/mobile
dart format --output=none --set-exit-if-changed .
flutter analyze
flutter test
```

## Coverage by suite

| Suite          | Location                                      | Dependencies                | Scope                                                     |
| -------------- | --------------------------------------------- | --------------------------- | --------------------------------------------------------- |
| API unit       | `apps/api/src/**/__tests__/`                  | None                        | Service rules and failure paths                           |
| API HTTP       | `apps/api/test/*.e2e.spec.ts`                 | In-memory repositories      | Real Nest routing, guards, validation and error envelopes |
| Worker         | `apps/worker/src/__tests__/`                  | Fakes                       | Payload validation, handlers and permanent failures       |
| DB unit        | `packages/db/src/__tests__/`                  | None                        | Backoff and physical table naming                         |
| Migration      | `packages/db/src/__tests__/migration.spec.ts` | Empty disposable PostgreSQL | Legacy data/index preservation and real queue SQL         |
| Flutter        | `apps/mobile/test/`                           | Mock HTTP client            | API transport, sign-in and feature screens                |
| Mobile capture | `apps/mobile/integration_test/`               | iOS simulator and live API  | Sign-in, account, notifications and files screenshots     |
| Browser UAT    | `tests/uat/`                                  | Live stack and Chromium     | Theme, authentication and administration flows            |

API HTTP suites boot `AppModule` through `createTestApp()` in
`apps/api/test/support.ts`, replacing repositories and database access with
in-memory implementations. They verify the HTTP contract but do not verify SQL.
The expected `insert failed` and `connect ECONNREFUSED` stack traces exercise
failure handling; a successful test summary is the pass/fail signal.

## Run a focused suite

```bash
bun run --filter @lean/api test
(cd apps/api && bunx vitest run test/auth.e2e.spec.ts)
bun run lint
bun run typecheck
(cd apps/mobile && flutter test test/screens_test.dart)
```

## Database migration regression

Use an empty disposable database, never a developer's existing application DB.
The integration spec creates the legacy schema, inserts a row in every table,
applies migration `0007`, compares all rows and index OIDs, and exercises job
enqueue, claim, retry and completion. It commits fixtures and intentionally
requires a fresh database for each run. It skips when the variable is absent.

```bash
MIGRATION_TEST_DATABASE_URL=postgres://lean:lean@localhost:55432/migration_check \
  bun run --filter @lean/db test
```

CI provisions a dedicated PostgreSQL service for this test. The application's
normal migration command remains `bun run db:migrate`; the regression spec is
not an alternative migration runner. For deployment order and recovery, see
[the migration procedure](./deployment#table-naming-migration-0007).

## Browser acceptance tests

Start the local database and apply migrations/seeds. Playwright can reuse
running development servers or start the API, web and admin itself.

```bash
bun run bootstrap
bunx playwright install chromium
bun run uat
bunx playwright test tests/uat/theme.spec.ts
```

The HTML report is in `playwright-report/`. Investigate an authentication failure
before retrying: repeated sign-ins may hit the per-IP/email rate limiter.

## Documentation and demo assets

With the local stack running, `bun run docs:shots` updates desktop captures and
asserts the requested theme. The [mobile guide](./mobile#recapture-screenshots)
contains the iOS capture command. Use seeded local accounts, never personal or
production data.

```bash
bun run video:studio
bun run video:poster
bun run video:render
```

The Remotion composition is in `scripts/demo/`; output is a 1920×1080, 60 fps
MP4 and a poster in `docs/public/`. Animations derive from frame numbers, so
seeking and rendering use the same timing. The tour is silent and uses screenshots,
not synthetic product states. On systems where the downloaded headless browser
cannot launch, pass an installed Chromium-compatible executable:

```bash
bun run video:render --browser-executable="/path/to/chrome"
bun run video:poster --browser-executable="/path/to/chrome"
```

Review the output before publishing. Check image legibility, scene transitions
and the English/Vietnamese docs pages at desktop and mobile widths.

## CI and secret scanning

CI runs code checks, builds, Flutter checks, browser UAT, the migration regression
and Gitleaks. The UAT signing key is generated per run, masked in logs and passed
through `GITHUB_ENV`; it is not stored in the workflow.

Gitleaks can report a removed test key from historical commits. Changing the
current workflow does not clear that finding or make an old run pass. The
repository maintainer must review the reported commit through the security
process; do not suppress the rule, change scan coverage or rewrite history as a
routine build fix.

## Writing tests

- Put unit specs in `__tests__/<subject>.spec.ts` beside the subject and HTTP specs
  in `apps/api/test/<area>.e2e.spec.ts`.
- Assert observable behavior and error codes, including failure paths.
- Exercise the real boundary: a mocked repository cannot verify a SQL migration.
- Do not reimplement the production algorithm inside its test.
