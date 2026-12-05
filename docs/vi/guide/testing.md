# Kiểm thử

Mọi thứ chạy local; không cần CI minutes. Một thay đổi xong khi các lệnh này
pass:

```bash
bun run check            # ESLint + typecheck (mọi package) + toàn bộ suite Vitest
bun run format:check     # Prettier
bun run --filter @lean/admin build
bun run --filter @lean/web build
bun run docs:build           # khi đổi docs
cd apps/mobile && dart format --output=none --set-exit-if-changed . && flutter analyze && flutter test
```

## Test gì ở đâu

| Suite          | Vị trí                        | Cần Postgres | Cover                                                   |
| -------------- | ----------------------------- | ------------ | ------------------------------------------------------- |
| API unit       | `apps/api/src/**/__tests__/`  | không        | rule của service với fake                               |
| API HTTP (e2e) | `apps/api/test/*.e2e.spec.ts` | không        | app Nest thật, guard, validation, envelope, mã lỗi      |
| Worker         | `apps/worker/src/__tests__/`  | không        | handler, validate payload, failure vĩnh viễn            |
| DB helpers     | `packages/db/src/__tests__/`  | không        | retry backoff                                           |
| Mobile         | `apps/mobile/test/`           | không        | `ApiClient` với `MockClient`, login và màn hình feature |
| Browser UAT    | `tests/uat/`                  | **có**       | Playwright trên stack thật: theme, auth, admin          |

Các suite e2e boot cả `AppModule` qua `createTestApp()` trong
`apps/api/test/support.ts`. Nó thay `AuthRepository` và `DatabaseService`
bằng bản in-memory; override repository của một feature theo cách đó:

```ts
app = await createTestApp(
  …
```

## Smoke test thủ công

```bash
API=http://localhost:3001/api/v1
curl -s $API/health                                   # {"status":"ok","database":"ok"}
curl -s -X POST $API/auth/register -H 'content-type: application/json' \
  -d '{"email":"t1@example.com","password":"Sup3rSecret!","displayName":"T1"}'
curl -s -X POST $API/auth/forgot-password -H 'content-type: application/json' \
  -d '{"email":"t1@example.com"}'                     # mail xuất hiện ở http://localhost:8025
```

Các image production check tương tự với `bun run prod:up` (xem
[Triển khai](./deployment)).

## Browser UAT

`tests/uat/` chứa spec Playwright chạy trên stack thật: token theme và render
dark mode, flow register/login/guard trên web app, và admin console. Khi
`dev:all` đang chạy thì tái dùng luôn; chạy riêng thì `webServer` tự boot cả
ba server.

```bash
bunx playwright install chromium   # một lần
bun run uat                      # mọi spec, report HTML trong playwright-report/
bunx playwright test tests/uat/theme.spec.ts   # một file
```

API giới hạn tốc độ `/auth/login` theo IP+email. Nếu spec admin fail kẹt ở
`/login` ngay sau vài lần chạy, đó là limiter hoạt động đúng — spec đã tự
chờ hết cửa sổ ~60s rồi submit lại, hoặc đơn giản chạy lại sau một phút.
