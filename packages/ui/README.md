# @lean/ui

Presentational design system shared by the web and admin apps.

## Owns / Does not own

- Owns shadcn primitives, hand-written composites, design tokens and visual
  hooks.
- Does not own endpoint paths, session logic, transport or API contracts.
- Does not own app-specific orchestration or business copy beyond reusable
  presentation.

## Shape

- `src/ui/` is generated shadcn code; never hand-edit it. Apps import it as
  `@lean/ui/primitives/<name>`.
- `src/components/<area>/` holds hand-written composites grouped by domain
  (`auth`, `files`, `notifications`, `feedback`, `layout`, `forms`), imported
  as `@lean/ui/components/<area>/<name>`.
- `src/lib/` holds tiny shared utilities (`cn`, `toast`, zod field schemas,
  `formatFileSize`), imported as `@lean/ui/lib/<name>`.
- `src/hooks/` holds visual hooks (`use-dark`, `use-mobile`).
- `src/globals.css` is the single design-token source.
- There is no root barrel: every import is an exact subpath so bundles stay
  small and dependencies stay visible.

## Invariants and gotchas

- Components receive data and callbacks; they do not fetch server state.
- Form submit callbacks resolve to an error string or `null` on success.
- Tables must define intentional mobile behavior.
- Promote a component here only when a second app really consumes it.

## Verification

`bun run --filter @lean/ui typecheck` and `bun run --filter @lean/ui test`,
plus app builds and browser UAT.
