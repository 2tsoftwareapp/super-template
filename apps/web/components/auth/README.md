# Web auth feature

Registration, sign-in and password-reset screens for the public web app.

## Owns / Does not own

- Owns web-specific copy, screen composition, navigation and return paths.
- Does not own credential verification, reset-token handling or rate limits.
- Does not own raw endpoint calls; shared auth actions do.

## Shape

Each flow has a thin screen plus a form only when web-specific behavior exists:

- `login-screen.tsx`
- `register-screen.tsx` and `register-form.tsx`
- `forgot-password-screen.tsx` and `forgot-password-form.tsx`
- `reset-password-screen.tsx` and `reset-password-form.tsx`

## Invariants and gotchas

- Login/register success pushes a safe same-origin return path.
- Forgot-password success is intentionally ambiguous about account existence.
- Forms resolve submit failure to a visible error string or `null`.

## Verification

`tests/uat/web-auth.spec.ts` covers redirect, validation, login and reset-entry
flows.
