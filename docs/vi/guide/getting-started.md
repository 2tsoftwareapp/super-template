# Khởi động nhanh

Trang này đưa một bản clone mới thành stack đang chạy: API, worker, web, admin
và app mobile — kèm database, admin đã seed và hộp thư mail local.

## 1. Cài công cụ

| Công cụ | Version | Vì sao                                                                 |
| ------- | ------- | ---------------------------------------------------------------------- |
| Bun     | 1.3+    | package manager và script runner (`curl -fsSL bun.sh/install \| bash`) |
| Node.js | 24      | runtime cho API, worker, Next.js và Vitest                             |
| Docker  | bản mới | Postgres 18 và Mailpit cho dev local                                   |
| Flutter | stable  | chỉ cho `apps/mobile`                                                  |

Bất kỳ Postgres nào truy cập được qua `DATABASE_URL` đều thay được Docker.

## 2. Cài đặt và cấu hình

```bash
git clone https://github.com/2tsoftwareapp/super-template.git my-app
cd my-app
bun install
cp .env.example .env
```

`.env` được API, worker và các script database đọc. Biến export trong shell
thắng file. Mọi giá trị trong `.env.example` là placeholder local; xem
[Cấu hình](./configuration) để có danh sách đầy đủ.

## 3. Khởi động database và seed

```bash
bun run bootstrap
```

`bootstrap` chạy ba bước mà bạn cũng có thể chạy riêng:

```bash
docker compose up -d --wait   # Postgres :5434, Mailpit SMTP :1025, UI :8025
bun run db:migrate               # áp dụng packages/db/migrations
bun run db:seed
bun run db:seed:demo    # tuỳ chọn: user/notification/job demo đủ trạng thái                  # tạo admin từ ADMIN_EMAIL / ADMIN_PASSWORD
```

Seed idempotent: chạy lại sẽ in `admin already exists`.

## 4. Chạy các app

```bash
bun run demo     # hoặc: bootstrap + seed demo + dev:all
```

| Bề mặt  | URL                                 | Đăng nhập bằng                                |
| ------- | ----------------------------------- | --------------------------------------------- |
| API     | http://localhost:3001/api/v1/health | —                                             |
| Web     | http://localhost:3000               | tạo tài khoản ở `/register`                   |
| Admin   | http://localhost:3002               | `ADMIN_EMAIL` / `ADMIN_PASSWORD` trong `.env` |
| Mailpit | http://localhost:8025               | — (mọi mail worker gửi rơi vào đây)           |

`dev:all` chạy API, worker, web và admin trong một terminal với log có tiền
tố. Chạy riêng: `bun run dev`, `bun run dev:worker`, `bun run dev:web`,
`bun run dev:admin`.

![Web home](/screenshots/web-home.png)

## 5. Thử các flow chính

1. Mở http://localhost:3000/register và tạo tài khoản. Bạn vào `/account`.
2. Đăng xuất, bấm **Forgot password?** ở `/login`, nhập lại email đó.
3. Mở Mailpit ở http://localhost:8025 và theo link reset. Worker phải đang
   chạy thì mail mới rời queue.
4. Đăng nhập admin ở http://localhost:3002. User mới nằm ở **Users**; khoá họ
   và session web của họ chết ở request kế tiếp.
5. Ở **Jobs**, enqueue `demo.fail` và xem nó retry với backoff rồi fail.

## 6. Chạy app mobile

```bash
cd apps/mobile
flutter pub get
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3001   # Android emulator
flutter run --dart-define=API_BASE_URL=http://localhost:3001  # iOS simulator
```

Máy thật cần địa chỉ LAN của máy tính, ví dụ
`--dart-define=API_BASE_URL=http://192.168.1.20:3001`. Chi tiết và bản
release: [Mobile](./mobile).

## 7. Kiểm tra công việc

```bash
bun run check          # ESLint + typecheck + unit và e2e test
bun run format:check   # Prettier
```

Cả hai phải pass thì một thay đổi mới xong. Danh sách đầy đủ, gồm cả build và
Flutter, nằm ở [Kiểm thử](./testing).

## Bộ tài liệu này

```bash
bun run docs:dev     # http://localhost:5173/super-template/
bun run docs:build
```

Một push lên `main` đụng `docs/` sẽ deploy lại site lên GitHub Pages.
