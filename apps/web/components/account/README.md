# Web account feature

Signed-in user profile, password and sign-out surface.

## Owns / Does not own

- Owns account screen orchestration, profile form wiring and sign-out outcome.
- Does not own password policy, session revocation or profile persistence.
- Does not own raw auth transport; shared auth actions do.

## Shape

- `account-screen.tsx` wires current-user state, actions and navigation.
- `profile-form.tsx` is the display-name form view.

## Invariants and gotchas

- Logout navigates home and refreshes server components after cookie clearing.
- Profile save uses local saved feedback; mutation failure remains visible.
- `useCurrentUser` owns `/api/auth/me` loading and validation.

## Verification

Web auth/account flows in `tests/uat/web-auth.spec.ts`.
