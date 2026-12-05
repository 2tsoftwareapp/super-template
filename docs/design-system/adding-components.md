# Adding components

## Add a shadcn primitive

Run the CLI **inside `packages/ui`** — that is where `components.json` lives:

```bash
cd packages/ui
bunx shadcn@latest add date-picker
```

Files land in `src/ui/` and registry dependencies resolve automatically. The
package's `@lean/ui/primitives/*` export pattern exposes them directly — no
barrel edit is needed.

::: warning Keep generated code canonical
Do not hand-edit `src/ui/*` — a future `shadcn add` overwrite would lose the
change. Extend a primitive by wrapping it in a composite, or patch the
registry upstream.
:::

### Registry quirks this repo handles for you

- `utils` alias is the `cn` npm package (shadcn-ui's official `cn`), not
  `@/lib/utils` — new files already import it correctly.
- The registry emits `@/` alias imports; this repo's `components.json` maps
  them into the package and the codebase rewrites them to relative `./` and
  `../hooks/` paths, because `@/` resolves against the _consuming app's_
  tsconfig, not the package's. If you add a component by hand (not via CLI),
  write relative imports from the start. (The app tsconfigs also map `@/ui/*`
  and `@/hooks/*` to the package, so either spelling typechecks.)
- `Select` (Radix) and `NativeSelect` (styled `<select>`) are different
  components — pick per use case, see [catalog](./components#actions-and-forms).

## Write a composite

A composite is a hand-written widget at `src/` root that composes primitives.
Rules from `AGENTS.md` apply: one export per file, kebab-case name, ≤300
lines, ESLint-clean.

```tsx
// src/note-card.tsx
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export function NoteCard({ title, body }: { title: string; body: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>{body}</CardContent>
    </Card>
  );
}
```

Import siblings relatively (`./ui/card`, `./note-card`). The file is then
available as `@lean/ui/note-card`; no barrel edit is needed. If the composite
needs server-only or browser-only APIs, mark the file `"use client"` like the others.

## Verify

```bash
bun run --filter @lean/ui typecheck
bun run --filter @lean/admin build   # compiles the kit through a real app
bun run format:check
```

`bun run check` covers lint + typecheck + tests repo-wide.

## Promote an app-local component

When a second surface needs a component that started in `apps/*/components/`:

1. Move it to `packages/ui/src/<name>.tsx`.
2. Repoint its primitive imports to `./ui/*`.
3. Switch the apps to `@lean/ui/<name>` subpath imports.

Do not copy it — the whole point of the package is one implementation.
