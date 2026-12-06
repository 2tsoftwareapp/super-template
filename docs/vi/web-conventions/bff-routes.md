# BFF routes

Mọi browser request tới backend đều đi qua `app/api/**/route.ts` của chính app
đó. Browser không gọi `apps/api` trực tiếp.

## Route shape

```text
app/api/<resource>/route.ts
app/api/<resource>/[id]/route.ts
app/api/<resource>/[id]/<action>/route.ts
```

Ví dụ:

```text
app/api/files/route.ts
app/api/files/[id]/route.ts
app/api/files/[id]/download/route.ts
app/api/notifications/[id]/read/route.ts
app/api/jobs/[id]/retry/route.ts
```

Path BFF thường mirror backend API path sau `/api/v1`.

## Behavior bắt buộc

- Route handler là transport adapter mỏng.
- Mutating method (`POST`, `PATCH`, `PUT`, `DELETE`) phải kiểm tra request origin.
- Authenticated request dùng `proxyWithSession`.
- Binary download dùng `downloadWithSession`.
- Login, registration và password-change response có issue session phải dùng
  `startSession` hoặc session helper phù hợp.
- Không implement refresh rotation trong từng route riêng.
- Không expose backend access/refresh token trong JSON response.

Một route điển hình có shape:

```ts
export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!isSameOrigin(request)) return badOrigin();
  return proxyWithSession(request, "/files", {
    method: "POST",
    body: await request.formData(),
  });
}
```

Cách forward body tùy endpoint, nhưng security shape không đổi.

## Duplication giữa web và admin

Một số route mỏng cố ý tồn tại ở cả hai app vì mỗi app có cookie prefix và
audience riêng. Duplication này chấp nhận được khi route còn nhỏ. Không invent
code-generation hay inheritance layer chỉ để xóa một route mười dòng. Chỉ extract
khi phần lặp là behavior, không chỉ là path.
