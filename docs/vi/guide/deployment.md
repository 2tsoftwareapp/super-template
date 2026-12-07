# Triển khai

Repository ship một `Dockerfile` với target cho từng bề mặt và
`compose.prod.yaml`, chạy cả stack trên một host: Postgres, bước migrate +
seed chạy một lần, API, worker, web và admin.

```mermaid
flowchart LR
  subgraph internet["Internet"]
    u1([www.example.com])
    u2([admin.example.com])
    u3([api.example.com<br/>mobile])
  end
  proxy["reverse proxy<br/>TLS (Caddy, nginx…)"]
  subgraph host["compose.prod.yaml"]
    web["web :3000"]
    admin["admin :3002"]
    api["api :3001"]
    worker["worker"]
    migrate["migrate + seed<br/>(one-shot)"]
    pg[("postgres<br/>volume")]
    st[("storage<br/>volume")]
  end
  smtp[["SMTP provider"]]
  u1 --> proxy
  u2 --> proxy
  u3 --> proxy
  proxy --> web
  proxy --> admin
  proxy --> api
  web --> api
  admin --> api
  api --> pg
  api --> st
  worker --> pg
  worker --> smtp
  migrate --> pg
```

## 1. Chuẩn bị server

Bất kỳ host Linux nào có Docker và plugin Compose. Trỏ DNS cho hostname web,
admin và (nếu dùng mobile) API về nó.

```bash
git clone https://github.com/2tsoftwareapp/super-template.git app && cd app
cp .env.production.example .env.production
```

## 2. Điền `.env.production`

Thay mọi giá trị. Tối thiểu:

| Biến                            | Giá trị                                             |
| ------------------------------- | --------------------------------------------------- |
| `POSTGRES_PASSWORD`             | password random dài                                 |
| `JWT_ACCESS_SECRET`             | `openssl rand -base64 48`                           |
| `SMTP_URL`, `MAIL_FROM`         | provider mail của bạn (`smtp://user:pass@host:587`) |
| `WEB_URL`, `WEB_ORIGIN`         | `https://www.example.com` — mail reset link tới đây |
| `ADMIN_URL`, `ADMIN_ORIGIN`     | `https://admin.example.com`                         |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | admin đầu tiên; seed tạo một lần                    |
| `ALLOW_REGISTRATION`            | `false` nếu chỉ admin tạo tài khoản                 |
| `CORS_ORIGINS`                  | để trống trừ khi app browser gọi API trực tiếp      |

Mọi biến: [Cấu hình](./configuration).

## 3. Khởi động

```bash
bun run prod:up
# tương đương: docker compose -f compose.prod.yaml --env-file .env.production up -d --build
```

Thứ tự mỗi lần start: Postgres healthy → `migrate` áp migration mới và seed
admin (idempotent) → API start và qua health check → worker, web và admin start.

```bash
docker compose -f compose.prod.yaml --env-file .env.production ps
curl -s localhost:3001/api/v1/health      # {"status":"ok","database":"ok"}
```

## 4. Đặt TLS phía trước

Container nói HTTP thuần. Terminate TLS ở reverse proxy trên host.
Ví dụ với [Caddy](https://caddyserver.com), tự lấy certificate:

```
www.example.com {
  reverse_proxy localhost:3000
}
admin.example.com {
  reverse_proxy localhost:3002
}
api.example.com {
  reverse_proxy localhost:3001
}
```

- Cookie `Secure` ở production nên web và admin chỉ chạy trên HTTPS.
- `TRUST_PROXY` quyết định API tin `X-Forwarded-For` của ai cho rate limit.
  Mặc định `uniquelocal` tin địa chỉ private (các BFF trên compose network);
  chỉnh nếu proxy của bạn tới API theo cách khác.
- Nếu bạn chỉ expose API cho mobile, nâng body size limit của proxy lên ít
  nhất `MAX_UPLOAD_BYTES`.
- Chỉ expose port của proxy ra public; giữ 3000–3002 và Postgres sau firewall.

## Update

```bash
git pull
bun run prod:up        # rebuild image, chạy migration mới, restart service thay đổi
```

Migration chạy trước khi API mới start. Viết migration sao cho API version
trước vẫn chạy được trong lúc áp dụng (thêm cột trước khi dùng; xoá chúng ở
release sau).

### Migration đổi tên bảng 0007

Đây là nâng cấp đồng bộ, không hỗ trợ chạy xen kẽ code cũ/mới. Backup PostgreSQL
và kiểm tra khôi phục được trước khi bắt đầu. Bật chế độ bảo trì ở các điểm vào
web/admin/mobile; dừng API và worker, build image mới, chạy migration rồi mới
khởi động lại. Không dùng quy trình rolling update thông thường cho lần này.

```bash
docker compose -f compose.prod.yaml --env-file .env.production stop api worker
docker compose -f compose.prod.yaml --env-file .env.production build
docker compose -f compose.prod.yaml --env-file .env.production run --rm migrate
docker compose -f compose.prod.yaml --env-file .env.production up -d
```

`0007_classified-table-names.sql` đổi tên sáu bảng cùng constraint/index trong
một transaction; không ghi lại hoặc xóa row, không tạo compatibility view.
Lock timeout là năm giây: nếu không lấy được lock, transaction thất bại và không
đổi tên dở dang. Xử lý transaction chạy lâu trước khi thử lại. Kiểm tra health,
đăng nhập, danh sách tệp, thông báo và claim một job trước khi mở lại traffic.

Nếu migration thất bại, tên cũ vẫn còn nguyên; giữ image cũ và xử lý nguyên nhân
trước khi thử lại. Nếu ứng dụng mới lỗi sau khi migration commit, tiếp tục bảo
trì và ưu tiên sửa tiến. Muốn về binary cũ, DBA phải chuẩn bị migration mới đổi
ngược cả bảng lẫn constraint/index; không sửa `0007` hay migration journal.
Nếu không thể sửa tiến, khôi phục backup đã kiểm chứng vào database riêng và
đối soát các write sau nâng cấp trước khi chuyển kết nối. Không rollback chỉ
binary vì schema đã đổi tên.

## Log và health

- `NODE_ENV=production` làm API và worker log một object JSON mỗi dòng, kèm
  request id. Đọc bằng
  `docker compose -f compose.prod.yaml logs -f api worker`.
- Mọi response mang `x-request-id`; tìm log theo nó.
- `/api/v1/health` trả 503 khi không tới Postgres; Docker đánh dấu container
  API unhealthy sau năm lần fail.

## Backup

Hai thứ giữ state: volume `postgres-data` và `api-storage`.

```bash
# database
docker compose -f compose.prod.yaml --env-file .env.production exec -T postgres \
  sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' | gzip > backup-$(date +%F).sql.gz

# file đã upload
docker run --rm -v lean-prod_api-storage:/data -v "$PWD":/out alpine \
  tar czf /out/storage-$(date +%F).tgz -C /data .
```

Restore vào database trống bằng `gunzip -c backup.sql.gz | docker compose … exec -T postgres psql -U … …`.
Test một lần restore trước khi cần.

## Scale

- **Worker**: `… up -d --scale worker=3`. Job được claim bằng `SKIP LOCKED`.
- **API**: stateless trừ upload trong `STORAGE_DIR`. Chạy nhiều bản chỉ với
  storage dùng chung (network volume) sau load balancer.
- **Database**: trỏ `DATABASE_URL` tới managed Postgres và bỏ service
  `postgres`.

## Không dùng Docker

```bash
bun install --frozen-lockfile
bun run build                                   # API, worker, db scripts, admin, web
node packages/db/dist/migrate.js && node packages/db/dist/seed.js
bun run --filter @lean/api start                # đọc ../../.env khi có
bun run --filter @lean/worker start
bun run --filter @lean/web start
bun run --filter @lean/admin start
```

Chạy mỗi cái dưới một supervisor (systemd, pm2) và export biến từ
[Cấu hình](./configuration) (API và worker cũng đọc `.env` ở root).
`migrate.js` tìm `../migrations` cạnh thư mục của nó; set `MIGRATIONS_DIR`
nếu bạn dời nó. Web và admin build một server standalone trong
`.next/standalone`, là thứ các image Docker chạy.
