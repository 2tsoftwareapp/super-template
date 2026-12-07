# Jobs và worker

Job là các row trong bảng `t_jobs`. API insert chúng; `apps/worker` claim bằng
`FOR UPDATE SKIP LOCKED`, nên nhiều worker chạy song song được mà không cần
Redis.

## Vòng đời

```mermaid
stateDiagram-v2
  [*] --> PENDING: API insert row
  PENDING --> PROCESSING: worker claim (SKIP LOCKED)
  PROCESSING --> DONE: handler ok
  PROCESSING --> PENDING: lỗi, còn attempts (backoff)
  PROCESSING --> FAILED: hết attempts / PermanentJobError
  PROCESSING --> PENDING: idle > 600 s (reclaim lock cũ)
  FAILED --> PENDING: retry thủ công (SQL)
  DONE --> [*]
  FAILED --> [*]
```

- Ngân sách mặc định: 5 lần thử (`max_attempts`).
- Backoff: 15 s × 2^attempts, trần 300 s.
- Row `PROCESSING` idle quá 600 s (`JOB_LOCK_TIMEOUT_SECONDS` trong
  `packages/db/src/jobs.ts`) bị reclaim, hoặc fail nếu hết attempts. Worker
  cũ không ghi đè được kết quả của claim mới hơn.
- Job type lạ và payload sai throw `PermanentJobError` và fail ngay, không retry.
- Worker claim 5 job một lượt và ngủ 500 ms khi queue rỗng. Khi SIGTERM/SIGINT
  nó ngừng claim, xử lý xong batch đang cầm rồi thoát.

## Loại job

| Type        | Payload                 | Tác dụng               | Xếp hàng bởi                       |
| ----------- | ----------------------- | ---------------------- | ---------------------------------- |
| `demo.echo` | JSON bất kỳ             | trả lại payload        | trang Jobs của admin               |
| `demo.fail` | JSON bất kỳ             | luôn fail (demo retry) | trang Jobs của admin               |
| `mail.send` | `{ to, subject, text }` | gửi qua `SMTP_URL`     | forgot-password, `POST /mail/send` |

## Thêm loại job

1. Thêm handler vào `apps/worker/src/handlers.ts`. Validate payload và throw
   `PermanentJobError` khi không thể thành công.
2. Thêm type vào `JOB_TYPES` trong `apps/api/src/modules/jobs/jobs.dto.ts` nếu
   admin được enqueue từ API.
3. Từ một feature, enqueue qua `JobsService` được export, trong cùng
   `DatabaseService.transaction` với write cần nó.
4. Thêm spec trong `apps/worker/src/__tests__/`.

## Vận hành

Xử lý queue một lần rồi thoát (tiện cho script và debug handler):

```bash
bun run --filter @lean/worker run:once
```

Chạy thêm worker để nhanh hơn; `SKIP LOCKED` giữ chúng khỏi lấy trùng row:

```bash
docker compose -f compose.prod.yaml --env-file .env.production up -d --scale worker=3
```

Xem queue (trang **Jobs** của admin hiển thị cùng dữ liệu):

```sql
SELECT status, count(*) FROM t_jobs GROUP BY status;
SELECT id, type, attempts, last_error, updated_at FROM t_jobs
WHERE status = 'FAILED' ORDER BY updated_at DESC LIMIT 20;
```

Retry job fail sau khi sửa nguyên nhân (ví dụ sai `SMTP_URL`):

```sql
UPDATE t_jobs SET status = 'PENDING', attempts = 0, run_at = now(), last_error = NULL
WHERE status = 'FAILED' AND type = 'mail.send';
```

Worker bị kill giữa job để lại row `PROCESSING`; chúng tự quay về `PENDING`
sau 600 s lock timeout. Đừng reset tay khi worker có thể còn đang chạy chúng.

Row cũ không tự xoá. Prune theo lịch nếu bảng lớn:

```sql
DELETE FROM t_jobs WHERE status = 'DONE' AND updated_at < now() - interval '30 days';
```
