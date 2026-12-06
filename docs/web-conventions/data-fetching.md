# Data fetching

## Contract first

Every shared API response shape has a zod schema in
`packages/next-bff/src/contracts.ts`. Client code validates important responses
at runtime instead of relying only on TypeScript assertions.

Names follow the rules in [Naming](./naming):

```ts
usersResponseSchema;
filesResponseSchema;
notificationsResponseSchema;
statsOverviewResponseSchema;
```

Derive client types from those schemas. Do not redeclare backend response
shapes by hand in table or list components.

## Generic async resources

Use `useApiResource` for client-side GET resources unless a feature has a clear
reason not to. It owns the hard parts once:

- aborting stale requests;
- ignoring responses that arrive out of order;
- catching network failures;
- resetting loading state;
- validating the response body with zod.

A feature hook adapts the generic hook to one resource:

```ts
const path = `/api/users?page=${page}&limit=${PAGE_SIZE}`;
const resource = useApiResource(path, usersResponseSchema, "Could not load users");
```

## Shared versus app-local hooks

Use an app-local hook when only that app has the feature:

```text
apps/admin/components/users/use-user-list.ts
```

Use a shared `@lean/next-bff` hook only when both apps need the same endpoint
behavior. Shared resource hooks may know endpoint paths; presentational
components in `@lean/ui` may not.

## Loading and errors

Every list or detail view must represent four states:

1. initial loading;
2. loaded content;
3. empty content;
4. recoverable error.

Use the shared `ErrorRetry` pattern for recoverable failures. Do not silently
swallow failed mutations. On mutation failure, keep the current data visible
and show the error near the action or list.

## Mutations

Use `sendJson` for JSON mutations. After a successful mutation either:

- reload the affected resource with `reload`, or
- update local state only when the response contract contains the authoritative
  object.

Prefer `reload` when filtering, search, pagination or server-side counts affect
what should be visible.
