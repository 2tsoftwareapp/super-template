# Enforcement

## Rules already enforced mechanically

The repository currently enforces these through lint, typecheck or tests:

- no `any` and no non-null assertions;
- file/function size and complexity limits;
- no root `@lean/ui` barrel imports in app code;
- no `@lean/next-bff` imports inside `@lean/ui`;
- no raw transport/resource imports in form, table, page or screen modules;
- no catch-all `@/utils` or `@/helpers` imports;
- no raw `process.env` reads or raw `fetch` calls inside React and browser feature modules;
- generated `packages/ui/src/ui` excluded from normal hand-written-code lint;
- no TypeScript `enum` declarations or TODO/FIXME/HACK comments;
- React hooks rules;
- API e2e and browser UAT in verification.

Do not document a rule as enforced unless one of those checks actually fails
when the rule is broken.

## Rules enforced by review until tooling exists

- shared data hooks live in `@lean/next-bff`;
- component prop types derive from API contracts rather than duplicating them;
- callback names follow `onPageChange`/`onSearchChange` style;
- tables define explicit mobile behavior;
- thin-route duplication between web and admin is intentional and limited.

When a review rule becomes repetitive, prefer adding an ESLint rule or a small
codemod instead of relying on memory.

## Review checklist

A frontend change is not ready when any of these are true:

- a browser component calls the backend directly;
- a route handler contains business logic;
- a component in `@lean/ui` knows an endpoint path;
- a mutation swallows failure or leaves loading stuck;
- an API response shape is hand-asserted without a contract;
- a page imports the root `@lean/ui` barrel;
- a new one-app component is promoted to a shared package prematurely;
- a user-visible flow changed without a UAT update;
- an interactive page implements views or mutations directly instead of delegating
  to a screen/feature units;
- a data hook renders JSX, navigates or shows toast;
- a view fetches server data or knows endpoint paths;
- an expected mutation failure is thrown, swallowed or left without user-visible
  error placement;
- a catch-all `utils`/`helpers` module appears instead of a concept-owned utility;
- raw environment access leaks into screens, forms or tables;
- a helper is promoted globally before a second real consumer exists;
- a filter sentinel such as `""` is mixed into a domain enum list;
- a comment narrates code instead of explaining a why or invariant;
- a screen renders `<main>` when a group layout or shell already owns it;
- chrome is hidden/shown through pathname conditionals instead of nested layouts;
- a client component reads `useSearchParams()` when the server page can normalize
  and pass the value;
- route error boundaries swallow the error object instead of reporting it;

## Migration order

Apply this standard in small, verifiable steps:

1. Update docs and examples so new code copies the target pattern.
2. Fix small inconsistencies such as local utility imports.
3. Move transport-aware hooks out of `@lean/ui`.
4. Derive duplicated response types from zod contracts.
5. Normalize ambiguous callback names.
6. Add lint enforcement where the rule is mechanical.
7. Run `bun run check`, `bun run build`, `bun run format:check` and
   `bun run uat` after each behavioral step.

Do not mix the architecture migration with a visual redesign.
