# Tham chiếu API

Base URL: `http://localhost:3001/api/v1`. Gửi `Authorization: Bearer <accessToken>`
trên mọi route không public. Mọi response mang header `x-request-id`; gửi
header của riêng bạn (chữ, số, `-`, `_`) để truy một call trong log.

## Envelope

```json
{ "data": { "id": "…" } }
{ "data": [ … ], "meta": { "page": 1, "limit": 20, "total": 42, "totalPages": 3 } }
{ "error": { "code": "USER_NOT_FOUND", "message": "User not found" } }
```

Body và query được validate theo route bằng `validate(Dto)`; property lạ bị
từ chối với `400 VALIDATION_FAILED`. Lỗi server (5xx) luôn trả
`INTERNAL_ERROR` với message chung; chi tiết được log. Route list nhận `page`
(từ 1) và `limit` (1–100, mặc định 20).

## Route

### Health

| Method | Path      | Truy cập | Mục đích                                                                |
| ------ | --------- | -------- | ----------------------------------------------------------------------- |
| GET    | `/health` | public   | `{ "status": "ok", "database": "ok" }`, hoặc 503 khi không tới Postgres |

### Auth và tài khoản

| Method | Path                    | Truy cập | Mục đích                                                                   |
| ------ | ----------------------- | -------- | -------------------------------------------------------------------------- |
| POST   | `/auth/register`        | public   | `{ email, password, displayName }` → session (201)                         |
| POST   | `/auth/login`           | public   | `{ email, password }` → session                                            |
| POST   | `/auth/refresh`         | public   | `{ refreshToken }` → session mới (rotation)                                |
| POST   | `/auth/logout`          | public   | `{ refreshToken}` → 204, thu hồi session đó                                |
| POST   | `/auth/forgot-password` | public   | `{ email }` → 202, luôn; gửi mail link khi tài khoản tồn tại               |
| POST   | `/auth/reset-password`  | public   | `{ token, password }` → 204, sign out mọi thiết bị                         |
| POST   | `/auth/change-password` | user     | `{ currentPassword, newPassword }` → session mới; các thiết bị khác bị out |
| GET    | `/auth/me`              | user     | user hiện tại                                                              |
| PATCH  | `/auth/me`              | user     | `{ displayName }`                                                          |

Một session là `{ accessToken, refreshToken, user }`. Mật khẩu 8–128 ký tự.
Login, register và forgot/reset password có rate limit; xem [Xác thực](./auth).

### Users (admin)

| Method | Path                | Mục đích                                             |
| ------ | ------------------- | ---------------------------------------------------- |
| GET    | `/users`            | list; `search` khớp email và display name            |
| GET    | `/users/:id`        | một user                                             |
| POST   | `/users`            | tạo (kèm notification chào mừng)                     |
| PATCH  | `/users/:id`        | đổi display name hoặc role                           |
| PATCH  | `/users/:id/status` | `ACTIVE` / `BLOCKED`; khoá thì user sign out mọi nơi |
| DELETE | `/users/:id`        | xoá                                                  |

Admin không thể khoá, xoá hay hạ quyền chính mình (`USER_SELF_ACTION_FORBIDDEN`).

### Stats (admin)

| Method | Path              | Mục đích                                                           |
| ------ | ----------------- | ------------------------------------------------------------------ |
| GET    | `/stats/overview` | một payload dashboard: số user/file/chưa đọc và job pending/failed |

### Files

| Method | Path                  | Truy cập    | Mục đích                           |
| ------ | --------------------- | ----------- | ---------------------------------- |
| POST   | `/files`              | user        | upload multipart, field `file`     |
| GET    | `/files`              | user        | file của mình; admin thấy mọi file |
| GET    | `/files/:id`          | owner/admin | metadata                           |
| GET    | `/files/:id/download` | owner/admin | bytes, kèm `Content-Disposition`   |
| DELETE | `/files/:id`          | owner/admin | xoá row lẫn bytes                  |

Loại file được phép: PNG, JPEG, WebP, PDF, plain text, CSV. File của người
khác trả `404 FILE_NOT_FOUND`, không bao giờ 403, để không lộ sự tồn tại.
Mỗi file tính vào quota `MAX_USER_STORAGE_BYTES` của người upload.

### Notifications, jobs, mail

| Method | Path                      | Truy cập | Mục đích                                                   |
| ------ | ------------------------- | -------- | ---------------------------------------------------------- |
| GET    | `/notifications`          | user     | notification của mình; `meta.unread` đếm chưa đọc          |
| PATCH  | `/notifications/:id/read` | user     | đánh dấu đã đọc                                            |
| POST   | `/notifications`          | admin    | `{ userId, type, title, body }`                            |
| GET    | `/jobs`                   | admin    | list; lọc bằng `status`                                    |
| GET    | `/jobs/:id`               | admin    | một job, kèm attempts và lỗi cuối                          |
| POST   | `/jobs`                   | admin    | `{ type, payload }`: `demo.echo`, `demo.fail`, `mail.send` |
| POST   | `/mail/send`              | admin    | `{ to, subject, text }` → 202, xếp hàng `mail.send`        |

Payload `mail.send` được validate ngay khi enqueue: `to`/`subject`/`text`
sai trả `400 JOB_PAYLOAD_INVALID` thay vì đốt lượt retry của worker. Worker
backoff khi lỗi database, timeout handler sau 60s, claim lại job bị bỏ dở và
mỗi giờ xoá session/reset/job đã xong/notification đã đọc quá hạn.

## Tài liệu tương tác

API tự sinh tài liệu bằng Swagger UI tại
[`http://localhost:3001/api/docs`](http://localhost:3001/api/docs)
(spec thô: `/api/docs-json`). Spec được generate từ chính controller và DTO
của Nest nên không bao giờ lệch code. Docs không được mount khi
`NODE_ENV=production`.

## Thử bằng curl

```bash
API=http://localhost:3001/api/v1

# Đăng ký (hoặc đăng nhập bằng /auth/login) và giữ access token
TOKEN=$(curl -s -X POST $API/auth/register \
  -H 'content-type: application/json' \
  -d '{"email":"jane@example.com","password":"Sup3rSecret!","displayName":"Jane"}' \
  | jq -r .data.accessToken)

curl -s $API/auth/me -H "authorization: Bearer $TOKEN"

# Upload và list file
curl -s -X POST $API/files -H "authorization: Bearer $TOKEN" -F file=@report.pdf
curl -s "$API/files?page=1&limit=10" -H "authorization: Bearer $TOKEN"

# Forgot password: link đến trong Mailpit (http://localhost:8025)
curl -s -X POST $API/auth/forgot-password \
  -H 'content-type: application/json' -d '{"email":"jane@example.com"}'
```

Call admin-only cần token admin, ví dụ từ `POST /auth/login` với
`ADMIN_EMAIL` / `ADMIN_PASSWORD`:

```bash
curl -s -X POST $API/jobs -H "authorization: Bearer $ADMIN_TOKEN" \
  -H 'content-type: application/json' -d '{"type":"demo.echo","payload":{"hello":"world"}}'
curl -s "$API/users?search=jane" -H "authorization: Bearer $ADMIN_TOKEN"
```

## Mã lỗi

Định nghĩa trong `apps/api/src/shared/errors.ts`.

| Code                         | Status | Khi nào                                                     |
| ---------------------------- | ------ | ----------------------------------------------------------- |
| `VALIDATION_FAILED`          | 400    | body, query hoặc path param không hợp lệ                    |
| `AUTH_RESET_TOKEN_INVALID`   | 400    | link reset không biết, đã dùng hoặc quá một giờ             |
| `REQUEST_REJECTED`           | 4xx    | 4xx framework khác không có code riêng                      |
| `AUTH_INVALID_CREDENTIALS`   | 401    | sai email hoặc password (kể cả sai current password)        |
| `AUTH_UNAUTHORIZED`          | 401    | token thiếu, hết hạn, sai hoặc bị thu hồi; user bị khoá/xoá |
| `AUTH_TOKEN_REUSED`          | 401    | refresh token cũ quay lại; mọi session bị thu hồi           |
| `AUTH_SESSION_ROTATED`       | 401    | thua refresh đồng thời; retry với token mới                 |
| `AUTH_FORBIDDEN`             | 403    | role không được phép; BFF: sai origin                       |
| `AUTH_REGISTRATION_DISABLED` | 403    | `ALLOW_REGISTRATION=false`                                  |
| `USER_SELF_ACTION_FORBIDDEN` | 403    | admin tác động chính tài khoản mình                         |
| `USER_NOT_FOUND`             | 404    |                                                             |
| `FILE_NOT_FOUND`             | 404    | không có, hoặc không phải của bạn                           |
| `JOB_NOT_FOUND`              | 404    |                                                             |
| `NOTIFICATION_NOT_FOUND`     | 404    |                                                             |
| `ROUTE_NOT_FOUND`            | 404    | path không tồn tại                                          |
| `JOB_NOT_RETRYABLE`          | 409    | job is not FAILED — only failures can retry                 |
| `JOB_PAYLOAD_INVALID`        | 400    | payload `mail.send` thiếu `to`/`subject`/`text` hợp lệ      |
| `USER_EMAIL_TAKEN`           | 409    | email trùng, kể cả đăng ký đồng thời                        |
| `FILE_TOO_LARGE`             | 413    | quá `MAX_UPLOAD_BYTES`                                      |
| `FILE_TYPE_NOT_ALLOWED`      | 415    | MIME không trong allow-list                                 |
| `RATE_LIMITED`               | 429    | quá nhiều lần thử                                           |
| `INTERNAL_ERROR`             | 500    | bất cứ điều gì bất ngờ                                      |
| `SERVICE_UNAVAILABLE`        | 503    | `/health` không tới được Postgres                           |
