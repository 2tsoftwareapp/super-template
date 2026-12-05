# Xử lý sự cố

## Cài đặt

**`bun: command not found`**
Cài bằng `curl -fsSL https://bun.sh/install | bash`, rồi mở shell mới
(installer thêm `~/.bun/bin` vào `PATH`).

**`node: command not found` hoặc `Unsupported engine` khi chạy script**
Bun chạy script, nhưng API, worker, Next.js và Vitest vẫn chạy trên Node 24.
Với nvm: `source ~/.nvm/nvm.sh && nvm use 24`.

**`docker compose up` fail: port 5434, 1025 hoặc 8025 đã được cấp**
Postgres hoặc Mailpit khác đang chạy. Dừng nó, hoặc đổi phía trái của port
mapping trong `docker-compose.yml` và `DATABASE_URL` / `SMTP_URL` tương ứng
trong `.env`.

**`bun run db:migrate` fail với `ECONNREFUSED 127.0.0.1:5434`**
Postgres chưa lên. `bun run bootstrap` chờ nó; nếu không, chạy
`docker compose up -d --wait` trước.

**`DATABASE_URL` rỗng / `Invalid environment` khi start**
Thiếu `.env`. `cp .env.example .env`. Mọi biến API được validate lúc start;
message nêu tên key sai.

**`JWT_ACCESS_SECRET` quá ngắn**
Cần ít nhất 32 ký tự. Tạo bằng `openssl rand -base64 48`.

## Đăng nhập

**Login admin báo "Invalid email or password" dù password đúng**
Seed chỉ tạo admin khi email chưa tồn tại; đổi `ADMIN_PASSWORD` sau đó không
cập nhật nó. Đổi từ trang **Account** của admin, hoặc xoá row user rồi chạy
lại `bun run db:seed`.

**"Too many attempts"**
Giới hạn login là 10 mỗi phút cho IP + email, và 50 mỗi 15 phút cho email.
Chờ, hoặc restart API (counter nằm trong memory API).

**Web hoặc admin cứ đẩy về `/login`, chỉ ở production**
Session cookie `Secure` khi `NODE_ENV=production`; browser bỏ chúng trên HTTP
thuần. Serve app qua HTTPS (xem [Triển khai](./deployment)).

**Login admin trả 403 "This console is for administrators" dù password đúng**
Đúng như thiết kế: admin console chỉ cấp session cho tài khoản có role
`ADMIN`. Đăng nhập bằng admin đã seed, hoặc nâng tài khoản ở trang **Users**
của admin (hoặc trong database).

**Mọi submit form trả 403 `AUTH_FORBIDDEN`**
BFF so sánh `Origin` của request với `WEB_ORIGIN` / `ADMIN_ORIGIN`. Set chúng
tới origin public chính xác: scheme, host và port, không trailing slash.

**Bị sign out ngay sau khi đổi mật khẩu trên thiết bị khác**
Dự kiến: đổi mật khẩu, reset hoặc khoá user thu hồi mọi session và access
token.

## Mail

**Không có mail reset**

1. Mở Mailpit ở http://localhost:8025.
2. Worker có đang chạy? `bun run dev:all` start nó; riêng: `bun run dev:worker`.
3. Xem trang **Jobs** của admin: `mail.send` fail hiện lỗi của nó.
4. Forgot-password trả 202 cho tài khoản không biết hoặc bị khoá, và không
   gửi gì.

**Link trong mail trỏ sai host**
Nó được dựng từ `WEB_URL`.

## Upload

**413 `FILE_TOO_LARGE`** — nâng `MAX_UPLOAD_BYTES` (và body limit của reverse proxy).
**415 `FILE_TYPE_NOT_ALLOWED`** — chỉ PNG, JPEG, WebP, PDF, plain text và CSV
được nhận; sửa allow-list trong `apps/api/src/modules/files/files.service.ts`.
**File mất sau rebuild container** — `STORAGE_DIR` phải nằm trên volume
(`api-storage` trong `compose.prod.yaml`).

## Jobs

**Job kẹt ở `PROCESSING`**
Worker của nó chết. Nó quay về `PENDING` 10 phút sau khi được claim.

**Job fail với `No handler for <type>`**
Type không có trong `apps/worker/src/handlers.ts`. Nó fail ngay, không retry.

Xem [Jobs và worker](./jobs#operations) để retry job fail.

## Mobile

**`Connection refused` / `Failed host lookup` trên Android emulator**
Dùng `API_BASE_URL=http://10.0.2.2:3001`; `localhost` là chính emulator.

**Máy thật không tới được API**
Dùng LAN IP của máy tính, giữ cả hai cùng mạng, và mở port 3001 trong
firewall.

**`Cleartext HTTP traffic not permitted` trong build release**
Build release cần API HTTPS (xem [Mobile](./mobile#cleartext-http)).

## Production

**`source .env.production` fail**
Đừng source; Compose và Node đọc nó như dòng `KEY=value` thuần.
Xem [Cấu hình](./configuration).

**Container API bị `unhealthy`**
`curl localhost:3001/api/v1/health`. 503 nghĩa là không tới được Postgres:
kiểm tra `POSTGRES_*` và `docker compose -f compose.prod.yaml logs postgres migrate`.

**`migrate` thoát với lỗi và không gì khác start**
Các service khác chờ nó. Đọc `docker compose -f compose.prod.yaml logs migrate`,
sửa nguyên nhân, chạy lại `bun run prod:up`.

**Rate limit đánh trúng mọi người cùng lúc**
API thấy địa chỉ proxy cho mọi request. Set `TRUST_PROXY` tới địa chỉ hoặc
network của proxy.

## Development

**`next dev` tạo file `AGENTS.md` trong `apps/web` hoặc `apps/admin`**
Không nên (`agentRules: false` trong `next.config.ts`). Xoá chúng.

**Lỗi type sau khi pull** — `bun install`, rồi `bun run typecheck`.

**Test API in `Error: insert failed` hoặc `ECONNREFUSED`**
Dự kiến: các test đó mô phỏng failure. Nhìn số pass/fail cuối cùng.
