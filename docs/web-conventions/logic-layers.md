# Logic layers

## Decision matrix

| Logic type                                  | Correct layer                                    |
| ------------------------------------------- | ------------------------------------------------ |
| route protection and security headers       | `proxy.ts`                                       |
| session cookie and refresh rotation         | `@lean/next-bff` server session helpers          |
| same-origin mutation guard                  | BFF route handler                                |
| backend business rules and authorization    | `apps/api`                                       |
| endpoint path and query-string construction | resource hook in `@lean/next-bff` or app feature |
| response runtime validation                 | zod contracts plus `useApiResource`              |
| loading/error/empty orchestration           | screen/container                                 |
| navigation after a successful flow          | screen/container                                 |
| success toast and flow-level copy           | screen/container                                 |
| field validation and submit state           | form component                                   |
| row/cell rendering and visual state         | view component                                   |
| design tokens and primitive behavior        | `@lean/ui`                                       |

If a rule protects data or money, the backend must enforce it. Frontend logic
only improves usability; it is never the authorization boundary.

## Typical flow

```text
user clicks
  → view callback
  → screen handler
  → mutation/action hook
  → client transport
  → BFF route
  → backend service
```

The reverse path carries outcomes:

```text
backend error envelope
  → BFF response
  → transport result
  → hook or screen error state
  → form/list error UI
```

## What goes in a feature hook

A feature data hook may own:

- endpoint paths;
- pagination and query params;
- polling cadence for the resource;
- response validation;
- mutation calls for the resource;
- returning typed data, loading, error and reload/mutation functions.

It must not render JSX, show toast, navigate or know dialog state.

## What goes in a screen

A screen may own:

- choosing which hook and view to use;
- filter/search state and passing it to the hook;
- translating mutation outcomes into toast/navigation/dialog close;
- deciding whether an error is a full-list error or an inline action error;
- composition order.

It must not construct raw query strings when the hook already owns them, and it
must not implement table rows or form fields inline.

## What stays in a view

A view may own:

- open/closed state of a local menu or confirmation dialog;
- local input focus and ephemeral interaction state;
- presentational branching such as empty, loading skeleton and populated state;
- accessibility attributes.

A view must not know where its data came from or how mutations are transported.

## Permission logic

Backend authorization is authoritative. The frontend may hide controls it knows
are useless, but must still handle a forbidden response because visibility can
be stale. Never encode role checks as the only protection.
