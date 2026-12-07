# Xác thực

## Token

- **Access token**: JWT, chỉ HS256, thời hạn `JWT_ACCESS_TTL` (15 phút mặc định).
- **Refresh token**: giá trị random opaque; chỉ hash SHA-256 được lưu trong
  `t_sessions`. Thời hạn `JWT_REFRESH_TTL` (30 ngày).

`JwtAuthGuard` load user từ database trên mọi request đã xác thực:

- user bị khoá hoặc xoá bị từ chối ngay;
- role lấy từ database, không phải token, nên hạ quyền áp dụng ở request kế;
- token phát hành trước `users.tokens_valid_after` bị từ chối. Reset password,
  đổi password và khoá user set cột đó, nên mọi access token đang lưu hành
  chết ngay thay vì sống hết 15 phút.

```mermaid
sequenceDiagram
  autonumber
  participant B as Browser
  participant N as web / admin BFF
  participant A as API
  participant D as Postgres
  B->>N: POST /api/auth/login (email, password)
  N->>A: POST /auth/login
  A->>D: verify hash, insert session (token hash)
  A-->>N: { accessToken, refreshToken }
  N-->>B: Set-Cookie (httpOnly) — JS không thấy token
  B->>N: GET /api/files (cookie)
  N->>A: GET /files (Bearer access)
  A->>D: load user: active? tokens_valid_after?
  A-->>N: { data }
  N-->>B: { data }
```

## Flow tài khoản

| Flow             | Route                        | Chuyện gì xảy ra                                                                                                      |
| ---------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Đăng ký          | `POST /auth/register`        | tạo `USER`, trả session. Tắt khi `ALLOW_REGISTRATION=false`. Email trùng → 409                                        |
| Đăng nhập        | `POST /auth/login`           | trả session                                                                                                           |
| Quên mật khẩu    | `POST /auth/forgot-password` | luôn 202. Nếu tài khoản tồn tại và active, lưu token đã hash và xếp hàng mail tới `${WEB_URL}/reset-password?token=…` |
| Đặt lại mật khẩu | `POST /auth/reset-password`  | dùng token (một lần, một giờ), set mật khẩu, thu hồi mọi session và access token                                      |
| Đổi mật khẩu     | `POST /auth/change-password` | kiểm tra mật khẩu hiện tại, thu hồi mọi thứ, trả session mới cho người gọi                                            |
| Hồ sơ            | `GET` / `PATCH /auth/me`     | đọc user, đổi `displayName`                                                                                           |
| Đăng xuất        | `POST /auth/logout`          | thu hồi session của refresh token đó                                                                                  |

Câu trả lời của forgot-password không bao giờ nói email có đăng ký hay không.
Reset token và mail của nó được ghi trong một transaction, nên mail không bao
giờ được xếp hàng cho token chưa lưu.

## Rotation refresh

```mermaid
sequenceDiagram
  participant N as BFF (hoặc mobile)
  participant A as API
  participant D as Postgres
  N->>A: GET /files (access token hết hạn)
  A-->>N: 401
  N->>A: POST /auth/refresh (refresh R1)
  A->>D: một transaction: thu hồi R1, insert R2
  A-->>N: cặp mới (access, R2)
  N->>A: retry GET /files (access token mới)
  A-->>N: { data }
  Note over N,A: request khác dùng lại R1<br/>nhận 401 (xem bảng dưới)
```

`POST /auth/refresh` thu hồi session được trình và tạo kế nhiệm trong một
transaction (`AuthRepository.rotateSession`). Chỉ một trong vài request đồng
thời thắng:

| Tình huống                                   | Response                                                 |
| -------------------------------------------- | -------------------------------------------------------- |
| token đang là current                        | 200 với cặp mới                                          |
| token bị rotate < 10 s trước (tab đồng thời) | 401 `AUTH_SESSION_ROTATED`; bên thắng vẫn hoạt động      |
| token bị rotate từ lâu (replay)              | 401 `AUTH_TOKEN_REUSED`; mọi session của user bị thu hồi |

## Rate limit

Login, register, forgot-password và reset-password chia hai bucket:

| Bucket    | Key        | Giới hạn       |
| --------- | ---------- | -------------- |
| `client`  | IP + email | 10 mỗi phút    |
| `account` | chỉ email  | 50 mỗi 15 phút |

Bucket account không phụ thuộc IP nên xoay `X-Forwarded-For` không vượt được.
Reset-password không có email trong body và chỉ dùng bucket client. Set
`TRUST_PROXY` tới proxy được phép set `X-Forwarded-For`, nếu không mọi request
trông như đến từ proxy.

## Client

- **Web và admin**: browser không bao giờ thấy token. `@lean/next-bff` giữ
  chúng trong cookie `httpOnly`, `SameSite=Lax` (`Secure` ở production) có
  thời hạn theo TTL, refresh khi 401 và retry một lần, và từ chối write bằng
  cookie khi `Origin` không phải `WEB_ORIGIN` / `ADMIN_ORIGIN`. Tên cookie có
  namespace theo app (`web_`/`admin_`) vì cookie không scope theo port — thiếu
  nó hai console trên một host sẽ chia một session. Login admin từ chối tài
  khoản không-admin bằng 403. Xem [Admin và web](./frontends).
- **Mobile**: refresh token nằm trong `flutter_secure_storage`; xem [Mobile](./mobile).
