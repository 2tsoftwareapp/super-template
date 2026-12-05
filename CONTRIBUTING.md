# Contributing

Read `AGENTS.md` first — it is the engineering contract and ESLint enforces
most of it.

## Ground rules

- One folder per backend feature: `<feature>.{controller,service,repository,dto}.ts`
  plus `__tests__/`.
- No `any`, no swallowed `catch`, no single-implementation interfaces, no
  forwarding-only use-case classes.
- UI lives in `packages/ui` (shadcn primitives in `src/ui/`, composites in
  `src/`); apps import from `@lean/ui` only — never `radix-ui` directly.
- Schema changes are new migration files; never edit an applied migration.
- Docs are bilingual: change `docs/<path>` and mirror it under `docs/vi/<path>`.

## Workflow

```bash
bun run setup        # first time: .env, deps, compose, migrate, seed
bun run dev:all      # api + web + admin + worker
bun run check        # lint + typecheck + tests — must pass
bun run format:check # prettier
bun run uat          # browser UAT against the running stack
```

A PR is mergeable when `check`, `format:check` and (for UI changes) `uat`
are green and every doc touched has its VI mirror updated.
