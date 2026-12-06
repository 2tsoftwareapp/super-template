# @lean/next-bff

Shared Next.js BFF infrastructure: session cookies, API transport, security,
wire contracts and browser resource hooks.

## Owns / Does not own

- Owns server-side proxy/session helpers and browser fetch/mutation helpers.
- Owns zod response contracts and shared resource hooks that know `/api/*`.
- Does not own business rules or final authorization; `apps/api` does.
- Does not own visual rendering or design tokens; `@lean/ui` does.

## Shape

- Server modules: `backend`, `session`, `routes`, `cookies`, `security`,
  `return-path` and search-param normalization.
- Client modules: `client`, `use-api-resource`, resource hooks and actions.
- `*-config.ts` modules are the only place this package reads server env.

## Invariants and gotchas

- Empty upstream responses must not be JSON-wrapped.
- Refresh rotation is shared per server process; rotated clients retry once.
- Resource hooks expose data/error/reload and mutations; they do not render,
  navigate or toast.
- Contracts validate the API wire format; domain enums and UI filter lists stay
  separate.

## Verification

`bun run --filter @lean/next-bff typecheck` and
`bun run --filter @lean/next-bff test`, plus web/admin build and UAT.
