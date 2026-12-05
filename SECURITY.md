# Security policy

## Reporting a vulnerability

Do not open a public issue for security problems. Email the maintainer or use
GitHub's private vulnerability reporting; include the affected endpoint,
reproduction steps, and impact. Expect an acknowledgement within a few days.

## What is already hardened

- Passwords hashed; only token **hashes** are stored (sessions, resets).
- Refresh tokens rotate; reuse revokes every session.
- Login and auth endpoints are rate-limited per client IP + email.
- Browser sessions ride httpOnly cookies; route handlers add a same-origin
  (CSRF) check and forward Bearer tokens — the API never trusts cookies.
- User blocking, password change and password reset invalidate live tokens.
- helmet headers, explicit CORS allow-list, `forbidNonWhitelisted` DTOs,
  allow-listed upload MIME types and byte limits.
- Secrets only come from environment variables; `.env` is gitignored and
  `.env.example` holds placeholders.

## Keep it that way

- Never commit secrets, tokens or `.env` files.
- Do not weaken throttler, same-origin or role checks to make tests pass.
- Dependency bumps: prefer versions published more than a week ago.
