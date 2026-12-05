# Admin và web

Cả hai app dùng Next.js 16, React 19, Tailwind CSS v4 và
[shadcn/ui](https://ui.shadcn.com) (style `new-york`, base colour `neutral`,
CSS variables). Kiểu chữ là Be Vietnam Pro (subset latin + vietnamese),
self-host bởi `next/font` trong layout mỗi app — không có font CDN runtime.

Kit dùng chung nằm một lần trong `packages/ui` (`@lean/ui`): toàn bộ
primitive shadcn trong `src/ui/` (dialog, dropdown-menu, sidebar, form,
chart…) cộng composite viết tay ở `src/` root (`FilesTable`,
`NotificationsList`, `Pager`, `ConfirmButton`, `PageHeader`, `ThemeToggle`…).
Mỗi app import token qua `@lean/ui/globals.css` và scan package qua `@source`
— xem section [Design system](../design-system/) để có catalog đầy đủ.
Component được import từ subpath chính xác như `@lean/ui/primitives/button`
hoặc `@lean/ui/page-header`; root barrel chỉ là compatibility surface và ESLint
chặn app code dùng nó, nhờ đó mỗi trang chỉ bundle phần nó render. Component
chỉ một app dùng ở trong `components/` của app đó.

Dark mode là class `.dark` trên `<html>`: script inline trong mỗi layout áp
lựa chọn đã lưu trước first paint, và `ThemeToggle` persist vào
`localStorage`. Cả hai app tôn trọng `prefers-reduced-motion`.

Thêm component bằng shadcn CLI bên trong `packages/ui`:

```bash
cd packages/ui
bunx shadcn@latest add dropdown-menu
```

Chi tiết: [Thêm component](../design-system/adding-components).

## Web (`apps/web`, port 3000)

| Trang              | Việc gì                                               |
| ------------------ | ----------------------------------------------------- |
| `/`                | landing page                                          |
| `/register`        | đăng ký, rồi thẳng tới `/account`                     |
| `/login`           | đăng nhập; link tới quên mật khẩu và đăng ký          |
| `/forgot-password` | hỏi email; link reset đến qua mail                    |
| `/reset-password`  | đọc `?token=` từ link mail và đặt mật khẩu mới        |
| `/files`           | upload, download, xoá file của bạn (phải đăng nhập)   |
| `/notifications`   | hộp thư: highlight chưa đọc, đánh dấu đọc, đọc tất cả |
| `/account`         | tên hồ sơ, đổi mật khẩu, đăng xuất (phải đăng nhập)   |

`proxy.ts` đẩy khách chưa đăng nhập của `/account`, `/files` và
`/notifications` về `/login?next=<path-gốc>` và form login quay lại đúng đó
sau khi sign-in. Nó chỉ kiểm tra session cookie tồn tại; API vẫn authorize mọi call.

|                  Đăng ký                   |                      Quên mật khẩu                       |
| :----------------------------------------: | :------------------------------------------------------: |
| ![Register](/screenshots/web-register.png) | ![Forgot password](/screenshots/web-forgot-password.png) |

## Admin (`apps/admin`, port 3002)

| Trang            | Việc gì                                                                   |
| ---------------- | ------------------------------------------------------------------------- |
| `/login`         | đăng nhập; mọi call console cần role `ADMIN` (role khác nhận 403)         |
| `/`              | dashboard: link tới mọi section                                           |
| `/users`         | search, phân trang, tạo (kèm role), sửa, khoá, xoá (kèm confirm)          |
| `/files`         | mọi upload: upload, download hoặc xoá                                     |
| `/jobs`          | queue tự refresh theo status, enqueue payload đã type, xem payload/result |
| `/notifications` | soạn cho user bất kỳ; hộp thư của bạn với đánh dấu đọc / đọc tất cả       |
| `/account`       | đổi mật khẩu của chính bạn                                                |

![Admin dashboard](/screenshots/admin-dashboard.png)

## BFF (`packages/next-bff`)

Browser chỉ nói chuyện với route handler của chính app dưới `app/api/`. Chúng
forward tới API kèm access token từ cookie `httpOnly`. Package chia sẻ chứa
mọi thứ cả hai app cần:

| Export                                                  | Dùng ở               | Làm gì                                                              |
| ------------------------------------------------------- | -------------------- | ------------------------------------------------------------------- |
| `proxyWithSession(req, path, init)`                     | route handler        | forward kèm access token; 401 thì refresh một lần và retry          |
| `downloadWithSession(req, path)`                        | route handler        | stream response binary (download file)                              |
| `startSession(req, path, requiredRole?)`                | route login/register | gọi API và set cả hai cookie; từ chối role khác bằng 403            |
| `forwardPublic(req, path)`                              | route forgot/reset   | forward call public không cookie                                    |
| `endSession(req)`                                       | route logout         | thu hồi refresh token và xoá cookie                                 |
| `isSameOrigin`, `badOrigin`                             | mọi write            | chống CSRF trên mutation bằng cookie                                |
| `sessionFetch`, `sendJson`, `errorMessage` (`/client`)  | client component     | fetch route BFF; retry một lần sau khi thua refresh đồng thời       |
| `postJson` (`/client`)                                  | form                 | mutation JSON; resolve thành error message hoặc null khi thành công |
| `useApiResource` (`/resource`)                          | list/detail client   | abort request cũ, bắt network failure, validate bằng zod            |
| response schema (`/contracts`)                          | loader client        | runtime contract cho user, file, job, notification và stats         |
| `createSecurityContext`, `secureNext`, `secureResponse` | `proxy.ts`           | CSP nonce theo request và response header                           |

Hành vi đáng biết:

- Tên cookie có namespace theo app (`web_` / `admin_`, set qua
  `SESSION_COOKIE_PREFIX` trong mỗi `next.config.ts`). Cookie scope theo host,
  không theo port, nên thiếu prefix hai app trên `localhost` sẽ chia một hũ
  cookie và session user rò vào admin console.
- Route login admin truyền `requiredRole: "ADMIN"`: password đúng của tài
  khoản không-admin trả 403 thay vì cấp session không gọi được gì. `proxy.ts`
  của admin cũng đọc role claim và xoá session lạ thay vì load trang toàn lỗi.
- Thời hạn cookie theo `JWT_ACCESS_TTL` và `JWT_REFRESH_TTL`.
- Refresh đồng thời trong một server process chia một request; request vẫn
  thua (`AUTH_SESSION_ROTATED`) được `sessionFetch` retry.
- Response upstream không-JSON trở thành 502 thay vì crash.
- `proxy.ts` cũng áp Content-Security-Policy với nonce theo request. Next đọc
  nonce được forward và áp cho script của nó; script bootstrap theme dùng cùng
  nonce đó. `next.config.ts` thêm baseline tĩnh (`nosniff`, chặn frame,
  referrer policy, permissions policy, HSTS).

### Expose một route API ra browser

```ts
// apps/web/app/api/notes/route.ts
import type { NextRequest, NextResponse } from "next/server";
import { badOrigin, proxyWithSession } from "@lean/next-bff";
import { isSameOrigin } from "@/lib/is-same-origin";

export async function GET(request: NextRequest): Promise<NextResponse> {
  return proxyWithSession(request, "/notes");
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!isSameOrigin(request)) return badOrigin();
  return proxyWithSession(request, "/notes", { method: "POST", body: await request.text() });
}
```

Mọi handler `POST`, `PATCH` và `DELETE` kiểm tra origin trước.
Walk-through đầy đủ trong [Thêm một tính năng](./add-a-feature).
