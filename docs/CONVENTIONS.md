# Conventions

Concrete shape only. Rationale lives in the commit history and in `AGENTS.md`.

## A backend feature

```
apps/api/src/modules/<feature>/
  <feature>.module.ts       Nest wiring
  <feature>.controller.ts   route + DTO in, service out
  <feature>.service.ts      behaviour, one method per operation
  <feature>.repository.ts   Drizzle queries for this feature
  <feature>.dto.ts          class-validator request/response shapes
  __tests__/
```

Add a layer only when it holds something the others must not:

| Layer            | Add it when                              | Skip it when                   |
| ---------------- | ---------------------------------------- | ------------------------------ |
| `domain/`        | pure rules with edge cases worth testing | DTOs, mappers, getters         |
| separate service | a transaction or ≥2 collaborators        | forwarding one repository call |
| port/interface   | 2 implementations or a process boundary  | one implementation             |

## Naming

- Package `@lean/<area>`; file `kebab-case`; class `PascalCase`; DB `snake_case`.
- Name the concept and the unit: `timeoutMs`, `mustChangePassword`, `retryBudget`.
- Ban `data`, `info`, `result`, `helper`, `manager`, `tmp`.

## Local orientation READMEs

Every app, package and feature folder that owns behavior has a `README.md`.
Purely structural folders do not need one.

The file is orientation for a future agent or maintainer, not a duplicate of
these conventions. Keep it short enough to read before editing, usually under
40 lines, with only local facts:

```
# <Feature or package>

<one sentence of ownership>

## Owns / Does not own
## Shape
## Invariants and gotchas
## Verification
```

Use `Does not own` when the boundary is easy to violate. Update the README in
the same change that moves ownership or adds a non-obvious local invariant.

## Utility documentation

Do not create a separate README for every helper file. Documentation belongs
where the reader already is:

- a short JSDoc module/export header inside the helper when ownership,
  inputs, edge cases or usage boundaries are not obvious;
- a one-line catalog row in the folder `README.md` when the folder contains
  several concept-named modules;
- focused tests as executable usage examples for branching behavior.

A separate document is justified only when the unit is a mini-module with a
workflow several consumers must follow; in that case give it a feature-shaped
folder with its own README instead of `foo.ts` plus `foo.README.md`.

## Comments

Comments explain why a non-obvious decision is correct. Names, types and tests
explain what the code does. Do not narrate the next line, restate a type, or
keep commented-out code.

- Exported package hooks/actions/utilities get one short JSDoc sentence only
  when their contract is not obvious from the type.
- React components usually need no comment. A container/boundary may get one
  sentence when ownership is not obvious.
- Prop comments are reserved for semantics the type cannot express, such as a
  `string | null` error contract.
- Inline comments explain invariants, security decisions, protocol quirks,
  races and intentional workarounds. Put them above the statement.
- Section comments are allowed in barrels and generated catalogs only when the
  section itself carries meaning.
- TODO/FIXME/HACK comments do not merge. Write the limitation in docs or an
  issue instead.
- Generated files keep their upstream comments; do not restyle them.

Good:

```ts
// 204 responses have no body; wrapping them as JSON breaks the client contract.
```

Bad:

```ts
// increment the page
setPage(page + 1);
```

## Environment variables

Every variable has an owner and exactly one classification: secret, server
config, deployment URL, browser public value or test-only value.

- Names are `SCREAMING_SNAKE_CASE`. Browser-exposed values start with
  `NEXT_PUBLIC_` and must never be secrets.
- Use suffixes that carry meaning: `_URL` for a full URL, `_ORIGIN` for an
  origin, `_SECRET`/`_KEY`/`_TOKEN` for credentials, `_BYTES` for byte sizes,
  `_MS` or `_SECONDS` for time, `_TTL` for durations such as `15m`.
- API and worker variables are validated once at boot in `@lean/config`.
  Server-only Next/BFF values are read in concept-named config modules, not in
  React modules, screens, forms or tables.
- `NEXT_PUBLIC_*` is only for non-secret values a browser component truly
  needs. A server-rendered link does not need the public prefix.
- Every new variable updates `.env.example` with a placeholder and, when it is
  operational, `docs/guide/configuration.md`. Production secrets never receive
  real values in git.
- Boolean strings are parsed explicitly (`"true"`/`"false"` or a schema
  transform), never by truthiness.
- Do not log environment values. Do not reuse one variable for two different
  meanings across surfaces.

Adding a variable is not done until its classification, owner, validation or
default, `.env.example` entry, operational docs and browser exposure decision
exist.

## Constants

- Immutable primitives, tuples, lists and lookup maps use `UPPER_SNAKE_CASE`:
  `PAGE_SIZE`, `POLL_MS`, `USER_ROLES`, `STATUS_CLASSES`.
- Unit-bearing constants carry the unit: `SEARCH_DELAY_MS`,
  `MAX_UPLOAD_BYTES`.
- Default form state is `DEFAULT_VALUES` or `DEFAULT_FORM_VALUES`, not `EMPTY`.
- Runtime values derived from env are configuration values, not constants:
  use meaningful camel case such as `adminUrl` or `securityConfig`.
- React components, contexts and types remain `PascalCase`.
- Keep a constant in the nearest owning module. Promote only when a second
  real consumer exists. Never create a catch-all `constants.ts`.
- Use `as const` for immutable tuples and lookup maps. `Object.freeze` is not
  required for ordinary internal constants.
- Extract a literal only when it has domain meaning, is repeated, must stay in
  sync, or has a unit that is easy to misread.

## Enums and choice lists

Do not use TypeScript `enum`. Use an `as const` tuple plus a union type, and
use `z.enum` at runtime boundaries:

```ts
export const USER_ROLES = ["USER", "ADMIN"] as const;
export type UserRole = (typeof USER_ROLES)[number];
```

Separate three concepts:

1. Domain/wire values owned by the backend: `USER_ROLES`, `JOB_STATUSES`.
2. UI filter options, which may include a sentinel such as `""`:
   `USER_STATUS_FILTERS`, `JOB_STATUS_FILTERS`.
3. Client input choices, which may be narrower than every backend value:
   `ENQUEUEABLE_JOB_TYPES`.

Never put a filter sentinel into the domain list. Labels are lookup maps, not
wire values. Small duplication across the API/frontend process boundary is
acceptable, but the names and values must mean the same thing; within one
frontend surface, derive repeated literal choices from one exported list.

## Response and errors

- Controllers return `{ data }` (lists: `{ data, meta }`); the global
  `AppExceptionFilter` turns every failure into `{ error: { code, message } }`.
- Validate `@Body()`/`@Query()` with `validate(Dto)` from `src/shared/validation.ts`
  (tsx emits no decorator metadata, so a global pipe cannot see DTO types).
- Throw `AppError(code, message, status)` with a code from `src/shared/errors.ts`.
- Pagination: one helper, `buildPageMeta(total, page, limit)`. Do not hand-write
  `Math.ceil(total / limit)` in a feature.

## Database

- Schema lives in `packages/db/src/schema.ts`; queries in feature repositories.
- Multi-write operations use one transaction; reads never depend on one. Wrap
  them in `DatabaseService.transaction(...)`: every repository call inside joins it,
  also across features.
- Let constraints decide races (unique email, foreign keys) and map the error with
  `isUniqueViolation` / `isForeignKeyViolation`; a pre-read is not a check.
- New column = new migration (`bun run --filter @lean/db generate`).

### Physical names and table categories

Physical objects use lower-case English `snake_case`, at most 63 bytes. Prefixes
classify the data lifecycle; they do not appear in TypeScript exports or API paths.
This project keeps plural entity names (`m_users`), including for new tables.

| Prefix | Category                                   | Use when                                                      |
| ------ | ------------------------------------------ | ------------------------------------------------------------- |
| `m_`   | Master / マスタ                            | A maintained identity or reference used by other records      |
| `t_`   | Transaction / トランザクション             | An event, request or durable operational state                |
| `w_`   | Work / ワーク                              | Rebuildable intermediate data with an explicit cleanup policy |
| `v_`   | View / ビュー                              | An actual SQL view, not a stored table                        |
| `mv_`  | Materialized view / マテリアライズドビュー | A materialized query with an explicit refresh policy          |

Classify by purpose, not update frequency. Master rows may change; a short-lived
session is still an authoritative security record, not disposable work data.
Jobs retain retries, results and failure history, so the queue is transactional.
Do not create unused work tables or views to fill out the prefix list. Summary,
history and relation tables use `t_` unless a documented lifecycle justifies a
different category; `s_`, `h_` and `r_` are not additional conventions here.

| Logical name                      | Physical table      | Drizzle export   |
| --------------------------------- | ------------------- | ---------------- |
| User / 利用者                     | `m_users`           | `users`          |
| Session / セッション              | `t_sessions`        | `sessions`       |
| Password reset / パスワード再設定 | `t_password_resets` | `passwordResets` |
| Upload / アップロード             | `t_files`           | `files`          |
| Notification / 通知               | `t_notifications`   | `notifications`  |
| Job / ジョブ                      | `t_jobs`            | `jobs`           |

- Keep common columns consistent: `id`, `<entity>_id`, `created_at`, `updated_at`;
  timestamps use `_at`, byte counts `_bytes`, booleans `is_`/`has_` where applicable.
- Keep existing meaningful `role`, `status` and `type` values. Do not translate
  columns into romaji or introduce numeric `kbn`/`cd` codes without a domain need.
- Indexes and constraints include the physical table name, with `_idx`, `_key`,
  `_unique`, `_pkey` or `_fk` suffixes. Follow Drizzle's generated constraint names;
  do not mix in a second `i_`/`k_` scheme.
- Drizzle's internal migration journal is tool-owned and exempt from these prefixes.
- Raw SQL interpolates the Drizzle table object (`sql\`UPDATE ${jobs} ...\``),
  rather than repeating the physical name. Operational SQL uses the physical name.
- `src/__tests__/schema.spec.ts` in `packages/db` checks the table catalog.

These are project choices informed by [GiXo's naming guidance](https://www.gixo.jp/blog/12383/)
and [Future Architect's PostgreSQL guidelines](https://future-architect.github.io/arch-guidelines/documents/forDB/postgresql_guidelines.html),
not a universal Japanese standard. Both distinguish master, transaction and work
by purpose. GiXo also documents view/materialized-view prefixes.

## UI package

The detailed frontend contract lives in
[Web conventions](./web-conventions/). Summary rules here still apply:

- `packages/ui/src/ui/` is generated by the shadcn CLI
  (`cd packages/ui && bunx shadcn@latest add <name>`). Never hand-edit it;
  ESLint ignores it.
- `packages/ui/src/*.tsx` (root) are hand-written composites — the size rules
  apply. Import primitives as `./ui/<name>`, not the `@/` alias.
- App code imports exact subpaths such as `@lean/ui/primitives/button` or
  `@lean/ui/page-header`; `src/index.ts` is only a compatibility barrel.
- Design tokens live once in `src/globals.css`; apps only
  `@import "@lean/ui/globals.css"` and `@source` the package.
- A widget used by one app stays in `apps/*/components/`; promote to
  `packages/ui` only when a second app needs it.

## Tests

- Unit: `__tests__/<subject>.spec.ts` next to the subject.
- HTTP: `apps/api/test/*.e2e.spec.ts`, one file per area, booted with
  `createTestApp()` from `apps/api/test/support.ts`.
- Cover the failure path; a happy-path-only test is a demo, not a test.
