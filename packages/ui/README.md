# @lean/ui

Presentational design system shared by the web and admin apps.

## Owns / Does not own

- Owns shadcn primitives, hand-written composites, design tokens and visual
  hooks.
- Does not own endpoint paths, session logic, transport or API contracts.
- Does not own app-specific orchestration or business copy beyond reusable
  presentation.

## Shape

- `src/ui/` is generated shadcn code; never hand-edit it.
- `src/*.tsx` are hand-written composites.
- `src/globals.css` is the single design-token source.
- `src/index.ts` is a compatibility barrel; apps import exact subpaths.

## Invariants and gotchas

- Components receive data and callbacks; they do not fetch server state.
- Form submit callbacks resolve to an error string or `null` on success.
- Tables must define intentional mobile behavior.
- Promote a component here only when a second app really consumes it.

## Verification

`bun run --filter @lean/ui typecheck`, app builds and browser UAT.
