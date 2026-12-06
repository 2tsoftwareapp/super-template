# State and effects

## State categories

Use the shallowest state owner that can do the job:

| State                | Owner                        | Examples                                                   |
| -------------------- | ---------------------------- | ---------------------------------------------------------- |
| server state         | data hook                    | users, files, jobs, pagination meta                        |
| flow state           | screen                       | search text, selected status, dialog-after-submit behavior |
| local UI state       | view component               | confirm dialog open, menu open, password visibility        |
| form state           | form library inside the form | field values, validation, dirty/submitting                 |
| visual/browser state | UI hook                      | dark mode, media query                                     |

Do not copy server state into `useState` unless the user is explicitly editing a
draft. Derive values instead of synchronizing them.

## Effects

`useEffect` is for synchronization with an external system, not for ordinary
rendering logic. In this frontend the main external system is the network, and
`useApiResource` already owns that synchronization.

Do not write a new `useEffect` plus `fetch` pair in a screen. Put the behavior in
a resource hook or extend `useApiResource` if the behavior is generic.

Valid effect uses:

- polling owned by a resource hook;
- aborting or resetting a request when query inputs change;
- subscribing to browser/media events;
- focusing an input when a dialog opens.

Invalid effect uses:

- deriving one state value from another;
- formatting data for render;
- calling a parent callback after every state change;
- retrying business logic that belongs in a mutation handler.

## Search, filter and pagination

The screen owns user intent (`search`, `status`, `page`). The resource hook owns
turning that intent into an endpoint query. If the resource hook already accepts
search/filter inputs, do not duplicate query construction in the screen.

Debouncing is an interaction concern. Put it in a small feature hook or generic
client hook only when the behavior is needed and measurable; do not debounce by
default.

## Polling

Polling belongs in the resource hook because it is tied to server-state freshness.
The hook must stop on unmount and must not let overlapping responses write stale
state. The screen may enable or disable polling based on visible tab/state.

## Context

Do not create React context for one consumer or for values already available
near the top of the feature. Add context only when several nested consumers need
the same state and prop passing has become the actual problem.
