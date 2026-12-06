# Naming

## File và folder

| Loại           | Rule                 | Ví dụ                  |
| -------------- | -------------------- | ---------------------- |
| file component | `kebab-case.tsx`     | `user-create-form.tsx` |
| file hook      | `use-<name>.ts`      | `use-user-list.ts`     |
| file utility   | `kebab-case.ts`      | `is-same-origin.ts`    |
| page           | chuẩn Next.js        | `page.tsx`             |
| route handler  | chuẩn Next.js        | `route.ts`             |
| unit/UI test   | `<subject>.spec.ts`  | `users.spec.ts`        |
| API e2e test   | `<area>.e2e.spec.ts` | `stats.e2e.spec.ts`    |

Resource folder là danh từ số nhiều: `users/`, `files/`, `jobs/`,
`notifications/`.

Không tạo folder `common/`, `shared/`, `misc/` hoặc `helpers/`.

## Component

Tên file và export phải khớp nhau:

```text
user-create-form.tsx       -> UserCreateForm
users-table.tsx            -> UsersTable
page-header.tsx            -> PageHeader
```

Collection dùng resource số nhiều:

```text
UsersTable
FilesTable
JobsTable
NotificationsList
```

Form đặt theo action:

```text
UserCreateForm
UserEditForm
EnqueueJobForm
NotificationComposeForm
LoginForm
```

Không dùng suffix `Component`. Viết `UsersTable`, không viết `UsersTableComponent`.

## Hook

File và export bắt đầu bằng `use` cộng resource hoặc concern:

```text
use-user-list.ts       -> useUserList
use-user-actions.ts    -> useUserActions
use-api-resource.ts    -> useApiResource
```

Resource hook trả về tên resource khi tên hook đã đủ context:

```ts
const { users, meta, loading, error, reload } = useUserList(...);
```

Generic hook trả về `data`:

```ts
const { data, loading, error, reload } = useApiResource(...);
```

Dùng `reload` cho việc refresh server state. Không thêm alias thứ hai như `load`
trừ khi nó có nghĩa khác thật sự rõ.

## Callback prop

Callback prop bắt đầu bằng `on` và nói rõ event:

```ts
onDelete(file);
onMarkRead(id);
onToggleStatus(user);
onPageChange(page);
onSearchChange(value);
onStatusChange(value);
```

Tránh danh từ không nói được event:

```ts
onPage(page); // mơ hồ; dùng onPageChange
onUser(user); // không nói user vừa bị gì
```

Handler nội bộ có thể là verb trực tiếp như `create`, `save`, `remove`,
`markRead`. Không truyền prop tên `handleX` xuống component con.

## Mutation

Dùng domain verb:

```text
createUser
updateUser
blockUser
deleteUser
markRead
enqueueJob
```

Dùng `delete*` khi operation thật sự gọi API `DELETE`. Dùng `remove*` khi chỉ
xóa local/UI state.

## Type và schema

| Loại                   | Rule                     | Ví dụ                                    |
| ---------------------- | ------------------------ | ---------------------------------------- |
| zod object schema      | `<thing>Schema`          | `userSchema`                             |
| single response schema | `<thing>ResponseSchema`  | `userResponseSchema`                     |
| list response schema   | `<things>ResponseSchema` | `usersResponseSchema`                    |
| inferred API type      | derive bằng `z.infer`    | `type User = z.infer<typeof userSchema>` |
| creation form value    | `New<Thing>`             | `NewUser`                                |
| input kiểu DTO         | `<Thing>Input`           | `UpdateProfileInput`                     |

Không dùng `Data`, `Info`, `Result`, `Payload` làm type name độc lập.

## Utility/config names

- Utility file phải theo concept cụ thể: `is-same-origin.ts`, `format-file-size.ts`.
- Utility function là verb hoặc predicate: `formatFileSize`, `isSameOrigin`.
- Immutable constant dùng `UPPER_SNAKE_CASE`; parsed config object dùng camel case
  như `securityConfig`.
- Không đặt file/symbol là `utils`, `helpers`, `common` hoặc `misc`.

## Boolean và state

- Async state dùng nhất quán `loading` và `error`.
- Boolean prop giống built-in dùng adjective: `disabled`, `open`, `readOnly`.
- Boolean khác dùng `is`, `has` hoặc `can`: `isEmpty`, `hasAccess`, `canSubmit`.
- Không trộn `loading` và `isLoading` trong cùng public API của hook/component.
