# Users feature

Admin user management: list, inspect, create, edit, block and delete.

## Owns / Does not own

- Owns admin-facing user lifecycle behavior and self-protection rules.
- Does not own self-service registration or password reset; those belong to
  `auth`.
- Does not own authentication/session rotation.

## Shape

- `users.service.ts` owns lifecycle rules.
- `users.repository.ts` owns search/list and row mutations.
- `users.controller.ts` is admin-only and delegates validation/behavior.

## Invariants and gotchas

- An admin cannot block, delete or demote themselves.
- Email uniqueness is enforced by the database constraint, not a pre-read.
- Creating a user also writes that user's welcome notification in one
  transaction.
- User search escapes SQL wildcard characters.

## Verification

`users.e2e.spec.ts` covers lifecycle, uniqueness, authorization and
self-protection.
