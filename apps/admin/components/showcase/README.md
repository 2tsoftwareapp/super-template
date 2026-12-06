# UI showcase feature

Visual catalog of the shared design-system primitives and composites.

## Owns / Does not own

- Owns examples that demonstrate variants, states and token usage.
- Does not own production application behavior or data fetching.
- Does not define components; implementations live in `@lean/ui`.

## Shape

`showcase-screen.tsx` groups examples by component family and uses local visual
state only.

## Invariants and gotchas

- Use semantic tokens in examples; do not introduce one-off colors here.
- Update the showcase when adding or changing a shared primitive/composite.
- This page is a design-system smoke surface, not a substitute for UAT.

## Verification

`bun run --filter @lean/admin build` plus theme UAT; add a showcase-specific
browser assertion when a visual regression is not covered by token tests.
