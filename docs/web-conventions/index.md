# Web conventions

This section is the frontend contract for `apps/web`, `apps/admin`,
`packages/ui` and `packages/next-bff`. It expands the repository-wide rules in
`docs/CONVENTIONS.md`; it does not replace them.

## The short version

- App routes compose features. They do not own reusable UI.
- `app/api/**/route.ts` files are thin BFF transports, never business logic.
- `@lean/ui` is the presentational design system.
- `@lean/next-bff` owns session, transport, response contracts and shared data hooks.
- App code imports exact package subpaths, not root barrels.
- API response types derive from zod contracts. They are not redeclared by hand.
- A component stays app-local until a second app actually uses it.
- User-visible behavior is covered by UAT, not only by typechecking.

## Files in this standard

| File                                           | Scope                                                       |
| ---------------------------------------------- | ----------------------------------------------------------- |
| [Project structure](./project-structure)       | directory layout and ownership                              |
| [Module boundaries](./module-boundaries)       | what each package may know and dependency direction         |
| [Naming](./naming)                             | files, components, hooks, callbacks, types and state        |
| [Config and utilities](./config-and-utilities) | config, helper, utility, service and local/global placement |
| [Component composition](./composition)         | page/screen/view separation and extraction rules            |
| [Logic layers](./logic-layers)                 | which layer owns which decision                             |
| [State and effects](./state-and-effects)       | server state, UI state, effects, polling and context        |
| [Error handling](./error-handling)             | error flow and layer responsibilities                       |
| [Imports](./imports)                           | package subpaths, aliases and forbidden import patterns     |
| [BFF routes](./bff-routes)                     | `app/api` route shape and session/security rules            |
| [Data fetching](./data-fetching)               | contracts, hooks, loading, errors and mutations             |
| [Styling](./styling)                           | tokens, responsive behavior and generated primitives        |
| [Testing](./testing)                           | UAT organization and browser-flow expectations              |
| [Enforcement](./enforcement)                   | lintable rules, review checklist and migration order        |

## Status

This is the target standard. Existing code already follows most of it. Where it
does not — notably data hooks currently living in `@lean/ui` — treat the gap as
migration work, not as a precedent to copy.
