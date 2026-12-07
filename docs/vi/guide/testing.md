# Kiểm thử

Chọn bước kiểm tra theo phần thay đổi. Lệnh ở root không mặc định chạy Flutter,
browser UAT hay integration test migration database.

## Các bước kiểm tra

```bash
bun run check
bun run format:check
bun run build
bun run docs:build
```

`check` chạy ESLint, typecheck workspace và composition Remotion, sau đó chạy các
suite Vitest. Build docs khi tài liệu thay đổi. Flutter dùng SDK **3.44.6**, cùng
bản CI:

```bash
cd apps/mobile
dart format --output=none --set-exit-if-changed .
flutter analyze
flutter test
```

## Phạm vi từng suite

| Suite       | Vị trí                                        | Phụ thuộc                             | Kiểm tra                                             |
| ----------- | --------------------------------------------- | ------------------------------------- | ---------------------------------------------------- |
| API unit    | `apps/api/src/**/__tests__/`                  | Không                                 | Rule service và nhánh lỗi                            |
| API HTTP    | `apps/api/test/*.e2e.spec.ts`                 | Repository in-memory                  | Routing Nest thật, guard, validation, error envelope |
| Worker      | `apps/worker/src/__tests__/`                  | Fake                                  | Payload, handler và lỗi không retry                  |
| DB unit     | `packages/db/src/__tests__/`                  | Không                                 | Backoff và tên bảng vật lý                           |
| Migration   | `packages/db/src/__tests__/migration.spec.ts` | PostgreSQL trống, dùng riêng cho test | Giữ dữ liệu/index cũ và chạy SQL queue thật          |
| Flutter     | `apps/mobile/test/`                           | Mock HTTP client                      | API client, đăng nhập, các màn tính năng             |
| Chụp mobile | `apps/mobile/integration_test/`               | iOS simulator và API thật             | Đăng nhập, tài khoản, thông báo, tệp                 |
| Browser UAT | `tests/uat/`                                  | Stack thật và Chromium                | Theme, xác thực, trang quản trị                      |

HTTP suite dùng `createTestApp()` trong `apps/api/test/support.ts` để boot
`AppModule` và thay repository/database bằng bản in-memory. Suite kiểm tra HTTP
contract, không xác minh SQL. Stack trace `insert failed` và `connect ECONNREFUSED`
là kết quả mong đợi của test nhánh lỗi; đọc kết quả suite để xác định pass/fail.

## Chạy từng phần

```bash
bun run --filter @lean/api test
(cd apps/api && bunx vitest run test/auth.e2e.spec.ts)
bun run lint
bun run typecheck
(cd apps/mobile && flutter test test/screens_test.dart)
```

## Regression test migration

Chỉ dùng database trống có thể bỏ sau test, không dùng database ứng dụng đang có
dữ liệu. Spec tạo schema cũ, thêm fixture vào cả sáu bảng, áp migration `0007`,
so sánh toàn bộ row và index OID, rồi thử enqueue, claim, retry, complete job.
Test commit fixture nên mỗi lần chạy cần database mới. Khi thiếu biến dưới đây,
test được skip.

```bash
MIGRATION_TEST_DATABASE_URL=postgres://lean:lean@localhost:55432/migration_check \
  bun run --filter @lean/db test
```

CI cấp PostgreSQL riêng cho suite này. Lệnh migration ứng dụng vẫn là
`bun run db:migrate`; spec không thay thế migration runner. Xem
[quy trình nâng cấp](./deployment#migration-doi-ten-bang-0007) trước khi triển khai.

## Browser acceptance test

Khởi động database, chạy migration và seed. Playwright tái dùng dev server đang
chạy hoặc tự khởi động API, web, admin.

```bash
bun run bootstrap
bunx playwright install chromium
bun run uat
bunx playwright test tests/uat/theme.spec.ts
```

Report HTML ở `playwright-report/`. Kiểm tra nguyên nhân lỗi xác thực trước khi
retry: đăng nhập nhiều lần có thể chạm rate limit theo IP/email.

## Ảnh tài liệu và video demo

Khi stack local đang chạy, `bun run docs:shots` chụp desktop và xác minh đúng
theme. [Hướng dẫn mobile](./mobile#chup-lai-anh-demo) có lệnh chụp iOS. Chỉ dùng
tài khoản local đã seed, không đưa dữ liệu cá nhân hoặc production vào ảnh.

```bash
bun run video:studio
bun run video:poster
bun run video:render
```

Composition trong `scripts/demo/` xuất MP4 1920×1080, 60 fps và poster vào
`docs/public/`. Chuyển động tính từ frame để preview và render dùng cùng timing.
Video không có âm thanh, dựng từ ảnh app thật, không giả lập trạng thái sản phẩm.
Nếu browser headless tải tự động không khởi động được, chỉ định executable
Chromium tương thích đã cài:

```bash
bun run video:render --browser-executable="/path/to/chrome"
bun run video:poster --browser-executable="/path/to/chrome"
```

Kiểm tra độ rõ của ảnh, chuyển cảnh và trang docs Anh/Việt ở cả desktop/mobile
trước khi xuất bản.

## CI và quét secret

CI chạy code check, build, Flutter, browser UAT, regression migration và Gitleaks.
Khóa ký JWT cho UAT được sinh riêng mỗi run, mask trong log và truyền qua
`GITHUB_ENV`; workflow không lưu khóa cố định.

Gitleaks vẫn có thể báo khóa test đã xóa trong commit lịch sử. Sửa workflow hiện
tại không xóa finding đó hay làm run cũ pass. Maintainer cần review commit bị báo
theo quy trình bảo mật; không tắt rule, giảm phạm vi scan hay sửa lịch sử Git như
một bước sửa build thông thường.

## Viết test

- Unit spec ở `__tests__/<subject>.spec.ts` cạnh subject; HTTP spec ở
  `apps/api/test/<area>.e2e.spec.ts`.
- Assert hành vi và mã lỗi, bao gồm nhánh thất bại.
- Kiểm tra đúng boundary: mock repository không xác minh được migration SQL.
- Không viết lại thuật toán production bên trong test.
