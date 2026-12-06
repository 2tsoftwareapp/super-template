# Web notifications feature

Signed-in user's notification inbox.

## Owns / Does not own

- Owns inbox screen orchestration and user-visible mutation feedback.
- Does not own endpoint construction or read mutations; `useNotifications` does.
- Does not decide which notifications exist; backend features create them.

## Shape

`notifications-screen.tsx` wires the shared notification resource hook to the
shared notification list presentation.

## Invariants and gotchas

- Mark-all-read success uses toast because it is a page-level action.
- Individual read state changes reload through the resource hook.
- Empty, loading and error states stay inline and retryable.

## Verification

`tests/uat/notifications.spec.ts` covers receiving and marking a notification.
