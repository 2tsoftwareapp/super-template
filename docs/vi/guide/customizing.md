# Biến thành của bạn

Checklist để biến template thành project của bạn. Làm một lần, ngay sau khi
clone, rồi commit.

## 1. History mới (tuỳ chọn)

```bash
rm -rf .git && git init && git add . && git commit -m "Start from super-template"
```

## 2. Tên

| Cái gì             | Ở đâu                                                                    | Giá trị template                         |
| ------------------ | ------------------------------------------------------------------------ | ---------------------------------------- |
| Package gốc        | `name` trong `package.json`                                              | `super-template-lean`                    |
| Workspace scope    | `name` trong mọi `package.json`, import `@lean/*`                        | `@lean/…`                                |
| Compose project    | `name:` trong `compose.prod.yaml`                                        | `lean-prod`                              |
| Database local     | `docker-compose.yml`, `DATABASE_URL` trong `.env.example`                | `lean`                                   |
| Title web và admin | `metadata` trong `apps/*/app/layout.tsx`, copy ở `apps/web/app/page.tsx` | "Super Template", "Super Template Admin" |
| Người gửi mail     | `MAIL_FROM`                                                              | `no-reply@example.local`                 |
| Docs site          | `docs/.vitepress/config.mts` (`title`, `base`, repo link)                | `super-template`                         |
| Chủ sở hữu license | `LICENSE`                                                                |                                          |

Đổi scope `@lean` là tuỳ chọn. Nếu làm, thay tất cả một lượt rồi cài lại:

```bash
grep -rl "@lean/" --exclude-dir=node_modules --exclude-dir=.next --exclude=bun.lock . \
  | xargs sed -i 's#@lean/#@acme/#g'
bun install
bun run check
```

(Trên macOS dùng `sed -i ''`.)

## 3. Identity mobile

| Cái gì           | Ở đâu                                                                              | Giá trị template               |
| ---------------- | ---------------------------------------------------------------------------------- | ------------------------------ |
| Dart package     | `name` trong `apps/mobile/pubspec.yaml` (và import `package:`)                     | `lean_mobile`                  |
| Title app        | `title` trong `lib/main.dart`                                                      | `Super Template`               |
| Android id       | `namespace` và `applicationId` trong `android/app/build.gradle.kts`, folder Kotlin | `app.twotsoftware.lean_mobile` |
| Android label    | `android:label` trong `android/app/src/main/AndroidManifest.xml`                   | `Super Template`               |
| iOS bundle id    | `PRODUCT_BUNDLE_IDENTIFIER` trong Xcode (target Runner)                            | `app.twotsoftware.leanMobile`  |
| Tên hiển thị iOS | `CFBundleDisplayName` trong `ios/Runner/Info.plist`                                | `Super Template`               |

Application id và bundle id không đổi được sau release store đầu tiên.
Chạy `flutter analyze && flutter test` sau đó.

## 4. Giao diện

- Màu, radius và font: biến CSS trong `packages/ui/src/globals.css` — nguồn
  token duy nhất mà cả hai app import. Bất kỳ
  [theme shadcn](https://ui.shadcn.com/themes) nào cũng paste đè lên block
  `:root`/`.dark` được. Xem [Token và theme](../design-system/tokens).
- Component dùng chung cho web và admin nằm trong `packages/ui`. Thêm cái mới
  bằng `bunx shadcn@latest add <component>` bên trong `packages/ui` (đó là nơi
  có `components.json`); widget một-app để trong `apps/*/components/`.
- Mobile: `ThemeData` trong `apps/mobile/lib/main.dart`.

## 5. Công tắc hành vi

| Muốn                               | Làm                                                                               |
| ---------------------------------- | --------------------------------------------------------------------------------- |
| Tài khoản chỉ-mời                  | `ALLOW_REGISTRATION=false`; admin tạo user                                        |
| Session dài/ngắn hơn               | `JWT_ACCESS_TTL`, `JWT_REFRESH_TTL`                                               |
| Upload lớn hơn hoặc loại file khác | `MAX_UPLOAD_BYTES`; allow-list trong `files.service.ts` (và `models.dart` mobile) |
| Giới hạn login khác                | cấu hình throttler trong `apps/api/src/modules/auth/`                             |

## 6. Bỏ phần không cần

- **Không app mobile**: xoá `apps/mobile` và section của nó trong `README.md`.
- **Không web public**: xoá `apps/web` và service của nó trong
  `compose.prod.yaml` và target `web` trong `Dockerfile`. Link reset password
  trỏ tới `WEB_URL`, nên host trang reset ở chỗ khác hoặc bỏ flow đó.
- **Chỉ một frontend**: với một app duy nhất bạn có thể inline `packages/ui`
  vào `components/` của app đó và xoá package; khi còn hai app, giữ nó shared.
- **Job demo**: bỏ `demo.echo` / `demo.fail` khỏi
  `apps/worker/src/handlers.ts` và `JOB_TYPES` trong API.

Chạy full check sau mỗi lần bỏ:

```bash
bun install && bun run check && bun run format:check
```

## 7. Rồi thì

- Thay welcome text và landing page.
- Đọc [Thêm một tính năng](./add-a-feature) và build module đầu tiên.
- Trước khi lên prod, theo [Triển khai](./deployment).
