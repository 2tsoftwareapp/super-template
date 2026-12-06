# Error handling

## Error path

```text
apps/api AppError
  → { error: { code, message } }
  → BFF response
  → browser transport result
  → resource hook or mutation outcome
  → screen/form error state
  → user-visible error UI
```

Each layer either preserves meaning or adds the context it owns. No layer may
silently drop the error.

## Layer responsibilities

### Backend API

The backend validates business rules and returns a machine-readable `code` plus
a safe human-readable `message`. It does not leak secrets, stack traces or
database details.

### BFF route

The BFF forwards status and body. It handles session refresh and origin rejection,
but it does not rewrite domain errors unless transport itself failed.

### Browser transport

Transport helpers distinguish:

- HTTP error responses with an error envelope;
- network failure or an unreadable/non-JSON response;
- successful responses.

Transport does not decide toast text, retry policy or navigation.

### Resource hook

A query hook converts a failed load into `error` and resets `loading`. It does
not render the error. It exposes `reload` so the screen can offer retry.

### Mutation/action hook or screen

Expected HTTP failures are returned as outcomes or error strings; they are not
thrown as unexpected exceptions. The caller must handle the outcome. Unexpected
exceptions may propagate to an error boundary, but they must not be caught and
ignored.

### Route error boundary

A render-error boundary is the final owner of an unexpected render failure. It
must report the error through the app's current reporting path (console in this
template until monitoring exists), offer `reset()`, and show only safe details
such as the error digest. It must not render raw exception messages.

### Screen and form

The screen decides where the error belongs:

- initial list load failure → `ErrorRetry` or list-level error;
- failed mutation while data remains usable → inline/list action error;
- field validation failure → field message;
- forbidden or expired session → route/session behavior, not a toast only.

A form owns field-level errors. A screen owns flow-level failure copy.

## Error categories

| Category               | Frontend response                                   |
| ---------------------- | --------------------------------------------------- |
| validation/input error | show near the field or submit action                |
| unauthenticated        | let session/proxy redirect or clear session         |
| forbidden              | show an explicit permission error                   |
| not found              | empty/not-found state for that resource             |
| conflict               | explain the conflicting action near the form/action |
| rate limited           | tell the user to retry later; do not spin forever   |
| network or 5xx         | retryable error UI                                  |

These categories guide UX. Do not invent a parallel error-envelope format in the
frontend.

## Display copy

Prefer the backend message when it is safe and specific. Use the error code to
select frontend copy when the flow needs clearer wording. Always provide a
generic fallback for unknown failures.

Never display raw `Error.message` from an unknown exception to the user. Log or
propagate it according to the app's monitoring setup without including tokens,
passwords or personal data.

## Required tests

Every mutation flow needs at least one failure-path test or UAT assertion. A
list that can fail to load needs a retryable error path. Silent retry loops and
permanently stuck loading states count as bugs.
