# Admin notifications feature

Admin inbox plus notification composition for a selected recipient.

## Owns / Does not own

- Owns inbox orchestration, recipient search, compose form behavior and send
  outcome placement.
- Does not own notification persistence or recipient authorization.
- Does not own generic notification mutations; `useNotifications` does.

## Shape

- `notifications-screen.tsx` orchestrates inbox and compose dialog.
- `notification-composer.tsx` is a small feature container for recipient state.
- `use-recipient-users.ts` owns debounced recipient search.
- `notification-actions.ts` owns send mutation.

## Invariants and gotchas

- The composer is a container because recipient search is feature state, not a
  presentational concern.
- Compose submit follows error string or `null`; the screen closes the dialog
  only on success.
- User search is debounced before it reaches the BFF.

## Verification

`tests/uat/notifications.spec.ts` covers recipient search, send and user read.
