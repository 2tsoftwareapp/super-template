# Admin account feature

Password/settings surface for the currently signed-in admin.

## Owns / Does not own

- Owns the admin account screen composition.
- Does not own profile editing; admins currently only change password here.
- Does not own password rules or session revocation; the API does.

## Shape

`account-screen.tsx` wires the shared `ChangePasswordForm` directly to the
shared `changePassword` action.

## Invariants and gotchas

- The form submit contract is error string or `null`.
- Successful password change rotates the session through the BFF; no local
  token handling exists here.

## Verification

`bun run --filter @lean/admin typecheck` and browser auth/account UAT when
password behavior changes.
