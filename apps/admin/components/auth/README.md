# Admin auth feature

Admin sign-in screen and post-login navigation.

## Owns / Does not own

- Owns the admin login screen composition, admin-specific copy and return-path
  handling.
- Does not own the visual login form; that is `@lean/ui/login-form`.
- Does not verify role claims; the API and admin proxy enforce access.

## Shape

`login-screen.tsx` wires the shared form to the shared `login` action and the
app router.

## Invariants and gotchas

- Only same-origin absolute paths may be reused as `next` return paths.
- After login the screen both pushes the destination and refreshes server
  components.
- A signed-in non-admin is cleared by the proxy instead of entering endless
  403 pages.

## Verification

`tests/uat/admin.spec.ts` covers admin and regular-account sign-in behavior.
