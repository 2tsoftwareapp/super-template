# Data fetching

## Contract trước

Mọi shared API response shape có zod schema trong
`packages/next-bff/src/contracts.ts`. Client code validate response quan trọng ở
runtime thay vì chỉ tin TypeScript assertion.

Tên theo rule trong [Naming](./naming):

```ts
usersResponseSchema;
filesResponseSchema;
notificationsResponseSchema;
statsOverviewResponseSchema;
```

Client type derive từ schema đó. Không khai báo lại backend response shape bằng
tay trong table/list component.

## Generic async resource

Dùng `useApiResource` cho client-side GET resource trừ khi feature có lý do rõ
để không dùng. Hook này xử lý một lần các phần khó:

- abort stale request;
- bỏ response về sai thứ tự;
- catch network failure;
- reset loading state;
- validate response body bằng zod.

Feature hook adapt generic hook cho một resource:

```ts
const path = `/api/users?page=${page}&limit=${PAGE_SIZE}`;
const resource = useApiResource(path, usersResponseSchema, "Could not load users");
```

## Shared hook và app-local hook

Dùng app-local hook khi chỉ app đó có feature:

```text
apps/admin/components/users/use-user-list.ts
```

Dùng shared `@lean/next-bff` hook chỉ khi cả hai app cần cùng endpoint behavior.
Shared resource hook được biết endpoint path; presentational component trong
`@lean/ui` thì không.

## Loading và error

Mọi list/detail view phải biểu diễn đủ bốn state:

1. initial loading;
2. loaded content;
3. empty content;
4. recoverable error.

Dùng pattern `ErrorRetry` cho failure có thể retry. Không silently swallow
mutation failure. Khi mutation fail, giữ data hiện tại và show error gần action
hoặc list.

## Mutation

Dùng `sendJson` cho JSON mutation. Sau mutation thành công thì hoặc:

- reload resource bị ảnh hưởng bằng `reload`, hoặc
- update local state chỉ khi response contract chứa object authoritative.

Ưu tiên `reload` khi filter, search, pagination hoặc server-side count ảnh hưởng
tới dữ liệu cần hiển thị.
