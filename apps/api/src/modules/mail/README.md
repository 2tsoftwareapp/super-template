# Mail feature

Mail queueing API and service boundary.

## Owns / Does not own

- Owns conversion of a mail request into a `mail.send` job.
- Does not speak SMTP or send mail inside the HTTP request; the worker does.
- Does not own template rendering beyond the plain text contract currently
  accepted by the DTO.

## Shape

`mail.service.ts` is intentionally small because its only behavior is queueing;
`mail.controller.ts` exposes the admin-facing send endpoint.

## Invariants and gotchas

- SMTP may be slow or unavailable, so request/response must never wait for it.
- The payload contract queued here must stay compatible with the worker mail
  handler.

## Verification

`mail.e2e.spec.ts` covers the endpoint/queueing contract; worker tests cover
mail delivery behavior.
