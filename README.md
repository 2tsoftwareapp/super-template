# Super Template

A full-stack starter with a NestJS API, Next.js web and admin apps, a Flutter
client, and a PostgreSQL-backed worker.

[Documentation](https://2tsoftwareapp.github.io/super-template/) ·
[Quick start](#quick-start) · [Product preview](#product-preview) ·
[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

## Product preview

<img src="docs/public/screenshots/admin-dashboard.png" alt="Admin dashboard with account and job metrics" width="49%" />
<img src="docs/public/screenshots/web-home.png" alt="Public web application" width="49%" />

### Mobile

The current Flutter client on the iOS simulator, connected to the local API with
the seeded demo account. These are app captures, not design mockups.

<img src="docs/public/screenshots/mobile-login.png" alt="Flutter email and password sign-in" width="23%" />
<img src="docs/public/screenshots/mobile-home.png" alt="Flutter account home with notifications and files navigation" width="23%" />
<img src="docs/public/screenshots/mobile-notifications.png" alt="Flutter notifications with a seeded welcome message" width="23%" />
<img src="docs/public/screenshots/mobile-files.png" alt="Flutter files screen with the upload action" width="23%" />

[Watch the demo](https://2tsoftwareapp.github.io/super-template/#demo-video)
or [open the MP4](docs/public/demo.mp4). The video is a Remotion walkthrough of
the captured interfaces; it is not a continuous screen recording.

## Included

| Area             | Implementation                                                                           |
| ---------------- | ---------------------------------------------------------------------------------------- |
| Accounts         | Registration, sign-in, rotating refresh tokens, password recovery and profile management |
| Browser sessions | Next.js BFF with httpOnly cookies and separate web/admin cookie namespaces               |
| Administration   | User management, upload metadata, notifications, job inspection and retry                |
| Mobile           | Session restoration, sign-in, profile, notifications and file uploads                    |
| Background work  | PostgreSQL queue with `SKIP LOCKED`, bounded retries and stale-claim recovery            |
| Delivery         | Docker targets, Compose stack, database migrations, health checks and JSON logs          |
| Quality          | ESLint, TypeScript, unit/API tests, Playwright UAT and Flutter tests                     |

The `main` branch is a single-database starter. Multi-tenancy, SSO/MFA and the
plugin-based enterprise variant are maintained separately on `max`.

## Quick start

Install Bun (the version is declared in `package.json`), Node.js 24 and Docker
with Compose. Flutter **3.44.6** is required only for the mobile client and matches CI.

```bash
bun install
cp .env.example .env
bun run bootstrap
bun run dev:all
```

`bootstrap` starts PostgreSQL and Mailpit, applies migrations and creates the
admin account configured in `.env`. Keep the default credentials local; set your
own credentials and signing keys before deployment.

| Service    | Local address                       | Access                                       |
| ---------- | ----------------------------------- | -------------------------------------------- |
| Web        | http://localhost:3000               | Register an account                          |
| Admin      | http://localhost:3002               | `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env` |
| API health | http://localhost:3001/api/v1/health | No authentication                            |
| Mailpit    | http://localhost:8025               | Local email inbox                            |

For sample users, notifications and job states, run `bun run db:seed:demo`.
The local-only demo account is `demo@example.local` / `DemoUser123!`.

### Run mobile

```bash
cd apps/mobile
flutter pub get
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3001
```

Use `http://localhost:3001` for the iOS simulator. Physical devices need the
host's LAN address. Debug builds allow local HTTP; release builds require HTTPS.
See the [mobile guide](docs/guide/mobile.md) for platform setup and screenshot capture.

## Architecture

```mermaid
flowchart LR
  browser([Browser]) --> web["Next.js web :3000"] & admin["Next.js admin :3002"]
  web & admin -- "Bearer via BFF" --> api["NestJS API :3001"]
  mobile["Flutter mobile"] -- Bearer --> api
  api --> db[(PostgreSQL)]
  worker[Worker] -- "SKIP LOCKED" --> db
  worker --> smtp[SMTP]
```

Backend features are folders under `apps/api/src/modules/`, with controller,
service, repository and DTO files. Queries belong to the feature repository;
cross-feature access goes through exported services.

Physical database names use lifecycle prefixes: `m_users` for master data,
`t_sessions`, `t_password_resets`, `t_files`, `t_notifications` and `t_jobs` for
transactional records. `w_`, `v_` and `mv_` are reserved for work tables, views
and materialized views. TypeScript exports and API routes keep domain names.
See [conventions](docs/CONVENTIONS.md#physical-names-and-table-categories).

> Upgrading an existing database to migration `0007` requires a maintenance
> window. It renames tables and their indexes/constraints without deleting rows;
> old API/worker builds cannot run against the new names. Follow the
> [deployment procedure](docs/guide/deployment.md#table-naming-migration-0007).

## Repository

```text
apps/api/       NestJS API and feature modules
apps/web/       Next.js public application
apps/admin/     Next.js administration console
apps/mobile/    Flutter Android and iOS client
apps/worker/    PostgreSQL job processor
packages/db/   Drizzle schema, migrations, seeds and queue operations
packages/config/    Validated server configuration
packages/next-bff/  Browser session and API proxy
packages/ui/        Shared web primitives, composites and design tokens
docs/          English and Vietnamese VitePress documentation
scripts/demo/  Remotion composition using captured product screens
```

## Development commands

| Command                                 | Purpose                                                    |
| --------------------------------------- | ---------------------------------------------------------- |
| `bun run dev:all`                       | Start API, web, admin and worker                           |
| `bun run check`                         | Lint, typecheck and workspace tests                        |
| `bun run format:check`                  | Check repository formatting                                |
| `bun run uat`                           | Run browser acceptance tests                               |
| `bun run build`                         | Build TypeScript applications                              |
| `bun run db:generate` / `db:migrate`    | Generate and apply new migrations                          |
| `bun run docs:dev` / `docs:build`       | Preview and build documentation                            |
| `bun run docs:shots`                    | Recapture desktop screenshots with the local stack running |
| `bun run video:studio` / `video:render` | Preview and render the product demo                        |

Flutter checks run separately from `bun run check`:

```bash
cd apps/mobile
dart format --output=none --set-exit-if-changed .
flutter analyze
flutter test
```

CI also verifies the table-renaming migration against a dedicated PostgreSQL
service. The regression test preserves legacy fixtures and exercises queue SQL.
See [testing](docs/guide/testing.md) for the complete verification workflow.

## Documentation

- [Getting started](docs/guide/getting-started.md): prerequisites and first run.
- [Architecture](docs/guide/architecture.md): request flow, data model and boundaries.
- [Add a feature](docs/guide/add-a-feature.md): extend the API and clients.
- [Deployment](docs/guide/deployment.md): configuration, migrations and operations.
- [Engineering contract](AGENTS.md) and [conventions](docs/CONVENTIONS.md).

## License

[MIT](LICENSE)
