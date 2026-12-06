# Testing web behavior

## UAT layout

```text
tests/uat/
  env.ts
  helpers.ts
  admin.spec.ts
  web-auth.spec.ts
  theme.spec.ts
  files.spec.ts
  jobs.spec.ts
  notifications.spec.ts
  routing.spec.ts
  users.spec.ts
```

Tổ chức spec theo flow/resource người dùng nhìn thấy, không theo implementation
file.

## Một web flow test phải chứng minh gì

UAT hữu ích chứng minh user hoàn thành được flow, không chỉ page render:

- files: upload, download và delete;
- jobs: enqueue và inspect result;
- notifications: compose, search recipient, receive và mark read;
- users: create, edit, block và delete;
- auth: validation, failed login, successful login và return-url redirect;
- theme: token, dark mode và persistence.

## Test data rule

- Tạo user/file isolated cho destructive flow.
- Chỉ delete/mutate data do test tạo.
- Không assume seeded row nằm ở page đầu khi có search/pagination.
- Dùng shared helper cho login/register setup lặp lại.
- Giữ environment URL và seeded credential trong `env.ts`.

## Locator rule

Ưu tiên locator người dùng nhìn thấy:

```ts
page.getByRole("button", { name: "Upload", exact: true });
page.getByRole("row").filter({ hasText: email });
page.locator("#recipient-search");
```

Không assert Tailwind class string. Theme test được inspect CSS custom property
vì đó là subject của test.

## Coverage expectation

Khi thêm frontend feature, thêm/cập nhật UAT cho:

- happy path;
- một validation hoặc failure path;
- empty state nếu feature có;
- responsive behavior chỉ khi layout có mobile contract đặc biệt.

Suite chỉ có happy path là smoke test, không phải proof của feature.
