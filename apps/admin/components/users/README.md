# Users feature

Admin user management UI: search, list, create, edit, block and delete.

## Owns / Does not own

- Owns users screen orchestration, filter state, actions, forms and detail
  composition.
- Does not own lifecycle authorization or self-protection rules; the API does.
- Does not own raw transport; actions call the app BFF through shared helpers.

## Shape

- `users-screen.tsx` owns list state and outcome placement.
- `use-user-list.ts` owns debounced paged search.
- `user-actions.ts` owns mutations.
- `user-create-form.tsx`, `user-edit-form.tsx` and `users-table.tsx` are views.
- `user-detail-screen.tsx` and `use-user-detail.ts` own the detail flow.

## Invariants and gotchas

- `USER_STATUS_FILTERS` may contain the empty filter sentinel; domain statuses
  do not.
- Form submit callbacks resolve to an error string or `null`.
- Row-action failures are visible instead of swallowed.
- Role choices derive from `USER_ROLES` in the wire contract.

## Verification

`tests/uat/users.spec.ts` covers create, edit, block and delete.
