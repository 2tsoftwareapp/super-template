# Config, helpers and utilities

## Terms

These words are not interchangeable:

- **Config** is input that changes behavior per environment or deployment.
- **Constant** is a fixed value owned by one feature or module.
- **Utility** is a small pure function with a concept-specific name.
- **Helper** is not a layer. If it does not have a better name, it probably does
  not deserve extraction yet.
- **Service** in frontend code is not a class. Application behavior belongs in
  resource hooks, action modules or transport helpers.

## Config rules

Environment-dependent values are read as close to the server boundary as
possible:

- `process.env` may appear in `next.config.ts`, `proxy.ts`, BFF route modules,
  concept-named server config modules under `apps/<app>/lib/`, or server-only
  shared packages;
- browser components use build-time public values only when they are explicitly
  `NEXT_PUBLIC_*`;
- do not scatter raw `process.env` reads through screens, forms or tables;
- parse/validate environment shape in one place when more than one value is
  needed.

Static feature configuration stays near its consumer:

```ts
const PAGE_SIZE = 20;
const STATUSES = ["", "ACTIVE", "BLOCKED"] as const;
```

Promote it to `apps/<app>/lib/<concept>-config.ts` only when several independent
features in the app share it. Promote it to a package only when a second app or
package needs the same contract.

Do not create `config.ts` for values used once. Do not hide business policy in
frontend config; backend remains authoritative.

## Utility rules

A utility must be small, concept-specific and preferably pure:

```text
is-same-origin.ts       -> isSameOrigin
format-file-size.ts     -> formatFileSize
build-login-url.ts      -> buildLoginUrl
```

Good utility names are verbs or predicates:

- verb: `formatFileSize`, `buildLoginUrl`;
- predicate: `isSameOrigin`, `hasSession`, `canRetry`;
- factory: `createSecurityContext`.

Banned as vague names: `utils.ts`, `helpers.ts`, `common.ts`, `misc.ts`,
`processData`, `handleStuff`, `doAction`.

A pure utility must not secretly read cookies, call fetch, mutate module state or
touch the DOM. If it does one of those things, name and place it according to the
side effect: transport helper, browser hook or screen action.

## Local versus global placement

Use the narrowest owner:

| Scope                             | Placement                             | Promotion trigger                            |
| --------------------------------- | ------------------------------------- | -------------------------------------------- |
| one component                     | same file                             | extraction improves testability or file size |
| one feature                       | `components/<feature>/<concept>.ts`   | used by several files in that feature        |
| one app                           | `apps/<app>/lib/<concept>.ts`         | used by independent features in that app     |
| both apps                         | package module                        | second app actually uses it                  |
| shared visual formatting          | `@lean/ui`                            | presentational and transport-free            |
| shared transport/session behavior | `@lean/next-bff`                      | depends on BFF/client behavior               |
| environment/schema config         | `@lean/config` or app server boundary | shared env contract exists                   |

Never promote because the code “might be useful later”. The second real consumer
is the trigger.

## Service rules

Do not create `UserService`, `FileService` or singleton service classes in the
frontend. The service responsibilities are split deliberately:

- GET/server-state behavior → resource hook;
- mutations tied to a feature → `<feature>-actions.ts` or `use-<feature>-actions.ts`;
- raw transport → `@lean/next-bff/client`;
- business rules → `apps/api` service layer.

Use an action module when mutation logic is meaningful but does not itself need
React state. Use a hook when it must coordinate state, polling or lifecycle.

## Constants naming

- Immutable primitive/tuple constants use `UPPER_SNAKE_CASE`: `PAGE_SIZE`,
  `PROTECTED_PATHS`.
- Environment/config objects use camel case with a meaningful suffix:
  `securityConfig`, `authConfig`.
- Do not export mutable module-level objects as configuration. If mutation is
  required, ownership must be explicit and documented.
