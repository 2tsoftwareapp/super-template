# Cấu hình

Mỗi process validate environment bằng Zod (`packages/config`) khi khởi động.
Giá trị thiếu hoặc sai dạng sẽ chặn boot bằng một dòng dễ đọc, ví dụ
`Invalid environment: JWT_ACCESS_SECRET: must be at least 32 characters`.

| File                      | Dùng cho                                       | Trong git |
| ------------------------- | ---------------------------------------------- | --------- |
| `.env.example`            | placeholder cho dev local                      | có        |
| `.env`                    | giá trị local của bạn (`cp .env.example .env`) | không     |
| `.env.production.example` | stack production (`compose.prod.yaml`)         | có        |
| `.env.production`         | giá trị production của bạn                     | không     |

API, worker và script database tự load `.env` (`--env-file-if-exists`).
Biến export trong shell thắng file.

::: warning Đừng `source` các file env
Docker Compose và Node đọc chúng như dòng `KEY=value` thuần. Giá trị như
`MAIL_FROM=Lean <no-reply@example.com>` hay list comma có space không phải
shell hợp lệ nên `source .env.production` sẽ fail. Đọc một giá trị bằng
`grep '^ADMIN_EMAIL=' .env.production | cut -d= -f2-`.
:::

## API (`apps/api`)

| Biến                     | Mặc định                | Ghi chú                                                        |
| ------------------------ | ----------------------- | -------------------------------------------------------------- |
| `DATABASE_URL`           | bắt buộc                | connection string Postgres                                     |
| `NODE_ENV`               | `development`           | `production` chuyển log sang JSON                              |
| `API_PORT`               | `3001`                  |                                                                |
| `JWT_ACCESS_SECRET`      | bắt buộc                | tối thiểu 32 ký tự, HS256. Tạo bằng `openssl rand -base64 48`  |
| `JWT_ACCESS_TTL`         | `15m`                   | `<number><s\|m\|h\|d>`                                         |
| `JWT_REFRESH_TTL`        | `30d`                   | cùng định dạng                                                 |
| `TRUST_PROXY`            | `loopback`              | Express `trust proxy`: số hop được set `X-Forwarded-For`       |
| `CORS_ORIGINS`           | rỗng (CORS tắt)         | origin, cách nhau bởi comma, được gọi API trực tiếp từ browser |
| `WEB_URL`                | `http://localhost:3000` | mail reset trỏ tới `${WEB_URL}/reset-password`                 |
| `ALLOW_REGISTRATION`     | `true`                  | `false` tắt `POST /auth/register`; admin vẫn tạo user được     |
| `STORAGE_DIR`            | `./storage`             | thư mục gốc upload, tương đối với working dir của API          |
| `MAX_UPLOAD_BYTES`       | `5242880` (5 MB)        | kiểm tra trước khi buffer file                                 |
| `MAX_USER_STORAGE_BYTES` | `104857600` (100 MB)    | tổng byte một user được giữ trên mọi upload                    |

API không bao giờ nói chuyện với SMTP: nó xếp hàng job `mail.send`, worker
gửi với cấu hình dưới đây.

BFF của web và admin gọi API từ server nên không cần CORS. Chỉ set
`CORS_ORIGINS` cho app browser tự gọi API.

## Worker (`apps/worker`)

| Biến           | Mặc định                 | Ghi chú                                                |
| -------------- | ------------------------ | ------------------------------------------------------ |
| `DATABASE_URL` | bắt buộc                 |                                                        |
| `NODE_ENV`     | `development`            | `production` chuyển log sang JSON                      |
| `SMTP_URL`     | không set                | thiếu thì job `mail.send` fail; loại job khác vẫn chạy |
| `MAIL_FROM`    | `no-reply@example.local` | người gửi của mọi mail                                 |

## Script database (`packages/db`)

| Biến             | Dùng bởi      | Mặc định                                                                |
| ---------------- | ------------- | ----------------------------------------------------------------------- |
| `DATABASE_URL`   | migrate, seed | bắt buộc                                                                |
| `MIGRATIONS_DIR` | migrate       | `packages/db/migrations`                                                |
| `ADMIN_EMAIL`    | seed          | `admin@example.local`                                                   |
| `ADMIN_PASSWORD` | seed          | `ChangeMe123!` ở local; bắt buộc và ≥12 ký tự khi `NODE_ENV=production` |

## Web và admin (`apps/web`, `apps/admin`)

Chỉ đọc trên server; không gì ở đây chạm tới browser.

| Biến                    | App    | Mặc định                | Ghi chú                                                  |
| ----------------------- | ------ | ----------------------- | -------------------------------------------------------- |
| `API_INTERNAL_URL`      | cả hai | `http://localhost:3001` | nơi BFF gọi API (không kèm `/api/v1`)                    |
| `JWT_ACCESS_TTL`        | cả hai | `15m`                   | thời hạn cookie `access_token`                           |
| `JWT_REFRESH_TTL`       | cả hai | `30d`                   | thời hạn cookie `refresh_token`                          |
| `WEB_ORIGIN`            | web    | `http://localhost:3000` | `Origin` chính xác được chấp nhận trên write bằng cookie |
| `ADMIN_ORIGIN`          | admin  | `http://localhost:3002` | tương tự, cho admin                                      |
| `ADMIN_URL`             | web    | `http://localhost:3002` | link tới admin trên landing page                         |
| `SESSION_COOKIE_PREFIX` | cả hai | `web_` / `admin_`       | prefix cookie riêng, set trong từng `next.config.ts`     |
| `NODE_ENV`              | cả hai | Next set                | `production` đánh dấu cookie `Secure` (chỉ HTTPS)        |

`SESSION_COOKIE_PREFIX` khác nhau giữa web và admin vì cookie bỏ qua port trên
cùng host. Mỗi app set giá trị trong `next.config.ts` (`web_` và `admin_`);
nó không đọc từ `.env.example` vì đây là một phần của app surface, không phải
deployment configuration.

Khi thêm biến mới, xác định classification trước: secret, server config,
deployment URL, browser public value (`NEXT_PUBLIC_*`) hoặc test-only value.
Sau đó thêm validation/default ở owning module, placeholder vào `.env.example`,
và một dòng vào đúng bảng trong file này.

Origin phải khớp chính xác với cái browser hiển thị: `http://127.0.0.1:3000`
không phải `http://localhost:3000`. Lệch thì trả `403 Bad origin`.

## Mobile (`apps/mobile`)

Chỉ lúc compile, qua `--dart-define`:

| Define         | Mặc định               | Ghi chú                                         |
| -------------- | ---------------------- | ----------------------------------------------- |
| `API_BASE_URL` | `http://10.0.2.2:3001` | origin API không kèm `/api/v1`; HTTPS ở release |

## Stack production (`compose.prod.yaml`)

`.env.production` chứa mọi thứ trên cộng cấu hình container Postgres:

| Biến                | Ghi chú                                   |
| ------------------- | ----------------------------------------- |
| `POSTGRES_USER`     | user database tạo lần đầu                 |
| `POSTGRES_PASSWORD` | bắt buộc; compose từ chối start nếu thiếu |
| `POSTGRES_DB`       | tên database                              |

Compose dựng `DATABASE_URL` từ các biến này và set
`API_INTERNAL_URL=http://api:3001` cho web và admin. Xem [Triển khai](./deployment).

Secret không bao giờ vào repository. `.env.example` chỉ chứa placeholder.
