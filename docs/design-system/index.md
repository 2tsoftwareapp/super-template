# Design system

Web and admin share one component kit: **`@lean/ui`** in `packages/ui`. It is a
[shadcn/ui](https://ui.shadcn.com) registry (`new-york` style, `neutral` base
colour, CSS variables) plus the composed widgets the starter ships with. One
kit, two apps, zero duplication — a component is written once and imported from
`@lean/ui` in both consoles.

## How it is wired

```text
packages/ui/
  components.json     shadcn CLI config — run `shadcn add` HERE, not in an app
  src/
    globals.css       every design token: colours, radius, fonts (light + dark)
    ui/               generated shadcn primitives — do not hand-edit
    hooks/            generated hooks (use-mobile) + use-dark
    *.tsx             composites: hand-written, shared across apps
    index.ts          compatibility barrel — app code imports subpaths instead
```

Two layers, two rules:

| Layer       | Owned by                      | Rule                                        |
| ----------- | ----------------------------- | ------------------------------------------- |
| `src/ui/`   | the shadcn CLI (`shadcn add`) | never hand-edit; regenerate instead         |
| `src/*.tsx` | you                           | hand-written composites, ESLint rules apply |

ESLint ignores `src/ui/` and `src/hooks/` — generated files are not held to the
300-line budget. Everything else in the package is.

## What an app does to use it

Each app's `app/globals.css` is five lines:

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "@lean/ui/globals.css"; /* all tokens live in the package */

@source "../../../packages/ui"; /* compile the package's classes */
```

That is the whole contract: tokens and component classes come from the
package, the app adds nothing. App-specific CSS goes below that block.

## Dark mode

A `.dark` class on `<html>` — no `next-themes`:

- an inline script in each `layout.tsx` applies the stored choice before first
  paint (no flash);
- `ThemeToggle` toggles the class and persists to `localStorage`;
- `useDark()` (MutationObserver) lets components like `Toaster` follow it;
- `prefers-reduced-motion` is respected globally.

## Providers

Two components must wrap the app once, in `layout.tsx`:

```tsx
import { Toaster } from "@lean/ui/primitives/sonner";
import { TooltipProvider } from "@lean/ui/primitives/tooltip";

<body>
  <TooltipProvider>{children}</TooltipProvider>
  <Toaster />
</body>;
```

`TooltipProvider` is required by `Sidebar` menu tooltips and any `Tooltip`
usage; `Toaster` hosts `toast()` calls.

## Naming

- Primitive → `ui/<name>.tsx`, named exports (`Button`, `DialogContent`…).
- Composite → `<name>.tsx` at `src/` root, `PascalCase`, one export per file
  where possible.
- Primitive names are never reused for composites (`NativeSelect` exists next
  to `Select`, `Pager` next to `Pagination`, `SkeletonRows` next to `Skeleton`).

Next: [tokens](./tokens) · [component catalog](./components) ·
[adding components](./adding-components)
