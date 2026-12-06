# Notifications feature

Per-user in-app notifications and read state.

## Owns / Does not own

- Owns notification creation, recipient inbox listing and mark-read behavior.
- Does not own cross-user fan-out orchestration beyond inserting the rows asked
  for by callers.
- Does not own push/email delivery.

## Shape

- `notifications.service.ts` maps rows and domain errors.
- `notifications.repository.ts` owns inbox queries and unread counts.
- `notifications.controller.ts` exposes list/read endpoints and admin compose.

## Invariants and gotchas

- Users can read only their own inbox; admin compose is separate.
- List metadata includes `unread` in addition to normal page metadata.
- Creating for an unknown recipient maps the foreign-key violation to 404.

## Verification

`notifications.e2e.spec.ts` plus browser notification UAT.
