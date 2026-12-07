# Kiến trúc

```
apps/
  api/      NestJS HTTP API (port 3001, prefix /api/v1)
  worker/   job runner: claim row từ bảng jobs
  web/      app Next.js public + BFF route handlers (port 3000)
  admin/    admin console Next.js + BFF route handlers (port 3002)
  mobile/   client Flutter (Android, iOS)
packages/
  db/        Drizzle schema, migrations, seed, queue helpers, hash password
  config/    Zod environment schemas (api, worker, mail)
  next-bff/  cookie session + API proxy dùng chung cho web và admin
  ui/        @lean/ui — design tokens + kit shadcn + composite dùng chung
docs/        site này + CONVENTIONS.md
```

```mermaid
flowchart LR
  browser([Browser])
  phone([Flutter app])
  subgraph next["Next.js"]
    web["web :3000<br/>BFF routes"]
    admin["admin :3002<br/>BFF routes"]
  end
  api["NestJS API :3001<br/>/api/v1"]
  db[("Postgres")]
  worker["worker"]
  smtp[["SMTP / Mailpit"]]
  disk[("STORAGE_DIR")]

  browser -- "httpOnly cookies" --> web
  browser -- "httpOnly cookies" --> admin
  web -- "Bearer" --> api
  admin -- "Bearer" --> api
  phone -- "Bearer" --> api
  api -- "Drizzle" --> db
  api --> disk
  worker -- "SKIP LOCKED" --> db
  worker --> smtp
```

- Browser không bao giờ giữ token. Các app Next.js giữ chúng trong cookie
  `httpOnly` và forward request tới API từ route handler của chính mình (BFF).
- Mobile gọi API trực tiếp và giữ refresh token trong keychain của nền tảng.
- API không tự gửi mail. Nó insert một job `mail.send` vào cùng database;
  worker gửi mail đó.

## Feature backend là folder

```
apps/api/src/modules/<feature>/
  <feature>.module.ts       wiring Nest
  <feature>.controller.ts   route + validation; không chứa business rule
  <feature>.service.ts      hành vi; một method cho một operation
  <feature>.repository.ts   mọi query feature này sở hữu
  <feature>.dto.ts          request/response shapes
  __tests__/                spec đặt cạnh code
```

Các feature hiện có: `auth`, `users`, `files`, `jobs`, `notifications`,
`mail`. Hạ tầng dùng chung nằm ở `apps/api/src/shared/`: database service,
exception filter, error codes, validation pipe factory, roles guard, request
logging và local storage.

Dependency chỉ một chiều. Một feature không bao giờ import repository của
feature khác; nó đi qua service được export của feature kia. Ví dụ,
`PasswordService` xếp hàng mail reset qua `MailService`, service này enqueue
qua `JobsService`.

[Thêm một tính năng](./add-a-feature) dẫn qua một module mới đầu-cuối.

## Pipeline request

```mermaid
flowchart TD
  req([request]) --> mw["helmet · CORS · request id"]
  mw --> jwt["JwtAuthGuard"]
  jwt --> roles["RolesGuard"]
  roles --> val["validate(Dto)"]
  val --> ctl["controller → service"]
  ctl --> ok(["200 { data }"])
  jwt -. "401" .-> err(["AppExceptionFilter → { error }"])
  roles -. "403" .-> err
  val -. "400" .-> err
  ctl -. "AppError" .-> err
```

Mọi request tới API đi qua, theo thứ tự:

1. `helmet` security header và CORS (`CORS_ORIGINS`).
2. Request id: dùng lại `x-request-id` hợp lệ hoặc tạo mới, echo trong
   response và mọi dòng log.
3. `JwtAuthGuard` (global): bỏ qua route `@Public()`, ngược lại verify bearer
   token và load user từ database.
4. `RolesGuard` trên route admin (`@Roles("ADMIN")`).
5. `validate(Dto)` trên body và query: property lạ bị từ chối.
6. Controller trả `{ data }`; `AppExceptionFilter` biến mọi lỗi throw thành
   `{ error: { code, message } }`.

## Dữ liệu

Schema: `packages/db/src/schema.ts`.

```mermaid
erDiagram
  m_users ||--o{ t_sessions : "refresh tokens"
  m_users ||--o{ t_password_resets : "reset tokens"
  m_users ||--o{ t_files : uploads
  m_users ||--o{ t_notifications : receives
  m_users {
    uuid id PK
    text email
    text role
    text status
    timestamptz tokens_valid_after
  }
  t_sessions {
    uuid id PK
    uuid user_id FK
    text refresh_token_hash
    timestamptz expires_at
    timestamptz revoked_at
  }
  t_jobs {
    uuid id PK
    text type
    jsonb payload
    text status
    int attempts
    timestamptz run_at
  }
```

| Bảng                | Chứa                                                        |
| ------------------- | ----------------------------------------------------------- |
| `m_users`           | email, password hash, role, status, `tokens_valid_after`    |
| `t_sessions`        | refresh token đã hash, thời điểm hết hạn và thu hồi         |
| `t_password_resets` | reset token đã hash, dùng một lần, sống một giờ             |
| `t_jobs`            | loại job, payload, trạng thái, attempts, `run_at`, lỗi cuối |
| `t_files`           | metadata upload; bytes nằm dưới `STORAGE_DIR`               |
| `t_notifications`   | thông báo theo người dùng, kèm `read_at`                    |

`m_` là master; `t_` là dữ liệu phát sinh/vận hành. `w_`, `v_`, `mv_` dành cho
work table, SQL view và materialized view tương ứng. Xem
[Quy ước database](../conventions#ten-vat-ly-va-phan-loai-bang) để phân loại bảng mới.

Thay đổi schema là một migration mới:

```bash
bun run db:generate   # viết packages/db/migrations/NNNN_*.sql từ schema.ts
bun run db:migrate
```

Không bao giờ sửa migration đã áp dụng. Commit SQL sinh ra và snapshot
`meta/` cùng nhau.

## Transaction

`DatabaseService.transaction(work)` giữ transaction đang mở trong
`AsyncLocalStorage`. Mọi repository call qua `database.db` bên trong `work`
đều join transaction đó, kể cả xuyên feature. Dùng nó khi một operation ghi
nhiều hơn một lần (ví dụ tạo user và notification chào mừng, hoặc lưu reset
token và xếp hàng mail của nó).

## Hai nhánh

| Nhánh  | Mục đích                                                                         |
| ------ | -------------------------------------------------------------------------------- |
| `main` | template lean này                                                                |
| `max`  | template enterprise đầy đủ (plugin architecture, multi-tenant, SSO/MFA, codegen) |

Nhánh `max` giữ [Architecture Wiki](https://2tsoftwareapp.github.io/super-template/docs-wiki/)
riêng, publish cùng site này.
