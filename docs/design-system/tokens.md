# Tokens and theming

All design tokens live in `packages/ui/src/globals.css`, once. Apps import
that file; there is nothing to keep in sync between web and admin.

## Colour tokens

Every colour exists in `:root` (light) and `.dark`. The palette is
**neutral** — greyscale surfaces, near-black primary — so any product colour
reads as a deliberate accent.

| Token                      | Used for                                    |
| -------------------------- | ------------------------------------------- |
| `background`/`foreground`  | page surface and body text                  |
| `card`/`card-foreground`   | cards, raised surfaces                      |
| `popover`/\*               | floating surfaces (menus, tooltips, toasts) |
| `primary`/\*               | main action colour                          |
| `secondary`/\*             | quiet actions                               |
| `muted`/`muted-foreground` | subdued surfaces and helper text            |
| `accent`/\*                | hover and selected states                   |
| `destructive`/\*           | delete and danger actions                   |
| `border`, `input`, `ring`  | strokes, form borders, focus ring           |
| `chart-1` … `chart-5`      | the five chart series colours (recharts)    |
| `sidebar`/\*               | the `Sidebar` component palette (9 tokens)  |

Utility classes map 1:1: `bg-primary`, `text-muted-foreground`,
`border-border`, `ring-ring/50`…

## Radius

`--radius: 0.625rem` is the base; `radius-sm/md/lg/xl` derive from it
(`-4px`, `-2px`, `+0`, `+4px`). Change one variable to re-shape the whole kit.

## Typography

```css
--font-sans: var(--font-vietnam), ui-sans-serif, system-ui, sans-serif;
--font-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, monospace;
--font-serif: ui-serif, Georgia, serif;
```

`--font-vietnam` is injected by `next/font` (Be Vietnam Pro, latin +
vietnamese subsets, self-hosted — no font CDN at runtime). To use another
typeface, change the `next/font` call in each `app/layout.tsx`; the token
stays valid.

## Retheming

1. Paste a theme from [ui.shadcn.com/themes](https://ui.shadcn.com/themes)
   over the `:root` and `.dark` blocks in `packages/ui/src/globals.css`.
2. Keep the `@theme inline` mapping and `@custom-variant dark` untouched.
3. Done — both apps retheme together.

::: warning One source of truth
Never define colour tokens in an app's `globals.css`. If a colour only exists
for one app, define it as a literal class on that element instead.
:::

## Motion

`tw-animate-css` provides the enter/exit animations the primitives use. The
`prefers-reduced-motion` block at the end of `globals.css` collapses all
animation to ~0 ms for users who ask for it — do not remove it.
