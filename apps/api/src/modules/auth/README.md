# Auth feature

Credentials, registration, sessions, profile self-service and password reset.

## Owns / Does not own

- Owns login/register/refresh/logout, `me`, password change/reset and the
  global JWT guard.
- Owns refresh-token rotation and replay handling.
- Does not own admin user management; that is `modules/users`.
- Does not send SMTP directly; reset mail is queued through `mail`.

## Shape

- `auth.service.ts` handles account/session behavior.
- `password.service.ts` handles every password-setting flow.
- `auth.repository.ts` owns user/session/reset-token queries.
- `token.service.ts` signs and verifies access tokens.
- `jwt-auth.guard.ts` is global and re-reads user state every request.

## Invariants and gotchas

- Refresh rotation is transactional; replay outside the grace window revokes
  every session.
- Unknown-email login uses a dummy hash to keep timing flat.
- Forgot-password always succeeds externally so account existence is not leaked.
- Every password reset/change revokes existing sessions.
- Rate limits key on client IP + email and require the BFF-forwarded IP.

## Verification

`auth.e2e.spec.ts` plus unit specs under `__tests__`.
