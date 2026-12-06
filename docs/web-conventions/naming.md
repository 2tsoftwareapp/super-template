# Naming

## Files and folders

| Kind           | Rule                 | Example                |
| -------------- | -------------------- | ---------------------- |
| component file | `kebab-case.tsx`     | `user-create-form.tsx` |
| hook file      | `use-<name>.ts`      | `use-user-list.ts`     |
| utility file   | `kebab-case.ts`      | `is-same-origin.ts`    |
| route page     | Next.js convention   | `page.tsx`             |
| route handler  | Next.js convention   | `route.ts`             |
| unit/UI test   | `<subject>.spec.ts`  | `users.spec.ts`        |
| API e2e test   | `<area>.e2e.spec.ts` | `stats.e2e.spec.ts`    |

Resource folders are plural nouns: `users/`, `files/`, `jobs/`,
`notifications/`.

Do not create folders named `common/`, `shared/`, `misc/` or `helpers/`.

## Components

The file name and exported component name must match:

```text
user-create-form.tsx       -> UserCreateForm
users-table.tsx            -> UsersTable
page-header.tsx            -> PageHeader
```

Use resource plurals for collections:

```text
UsersTable
FilesTable
JobsTable
NotificationsList
```

Use the action for forms:

```text
UserCreateForm
UserEditForm
EnqueueJobForm
NotificationComposeForm
LoginForm
```

Do not use a `Component` suffix. `UsersTable`, not `UsersTableComponent`.

## Hooks

Hook files and exports use `use` plus the resource or concern:

```text
use-user-list.ts       -> useUserList
use-user-actions.ts    -> useUserActions
use-api-resource.ts    -> useApiResource
```

A resource hook returns resource names when the hook name already supplies the
context:

```ts
const { users, meta, loading, error, reload } = useUserList(...);
```

A generic hook returns `data`:

```ts
const { data, loading, error, reload } = useApiResource(...);
```

Use `reload` for refreshing server state. Do not introduce a second alias such
as `load` unless it has a visibly different meaning.

## Callback props

Callback props start with `on` and name the event:

```ts
onDelete(file);
onMarkRead(id);
onToggleStatus(user);
onPageChange(page);
onSearchChange(value);
onStatusChange(value);
```

Avoid nouns without an event meaning:

```ts
onPage(page); // ambiguous; use onPageChange
onUser(user); // says nothing about what happened
```

Internal handlers may use direct verbs such as `create`, `save`, `remove` or
`markRead`. Do not pass props named `handleX` down to child components.

## Mutations

Use the domain verb:

```text
createUser
updateUser
blockUser
deleteUser
markRead
enqueueJob
```

Use `delete*` when the operation performs an API `DELETE`. Use `remove*` when
it only removes local/UI state.

## Types and schemas

| Kind                   | Rule                     | Example                                  |
| ---------------------- | ------------------------ | ---------------------------------------- |
| zod object schema      | `<thing>Schema`          | `userSchema`                             |
| single response schema | `<thing>ResponseSchema`  | `userResponseSchema`                     |
| list response schema   | `<things>ResponseSchema` | `usersResponseSchema`                    |
| inferred API type      | derive with `z.infer`    | `type User = z.infer<typeof userSchema>` |
| creation form value    | `New<Thing>`             | `NewUser`                                |
| input DTO-like type    | `<Thing>Input`           | `UpdateProfileInput`                     |

Do not use `Data`, `Info`, `Result`, `Payload` as standalone type names.

## Utility/config names

- Utility files are concept-specific: `is-same-origin.ts`, `format-file-size.ts`.
- Utility functions are verbs or predicates: `formatFileSize`, `isSameOrigin`.
- Immutable constants use `UPPER_SNAKE_CASE`; parsed config objects use camel case
  such as `securityConfig`.
- Do not name files or symbols `utils`, `helpers`, `common` or `misc`.

## Boolean and state naming

- Async state uses `loading` and `error` consistently.
- Built-in-like boolean props use adjectives: `disabled`, `open`, `readOnly`.
- Other booleans use `is`, `has` or `can`: `isEmpty`, `hasAccess`, `canSubmit`.
- Do not mix `loading` and `isLoading` in the same public hook or component API.
