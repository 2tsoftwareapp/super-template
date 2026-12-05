# Quy ước

Chỉ ghi hình dạng cụ thể. Lý do nằm trong lịch sử commit và `AGENTS.md`.

## Một feature backend

```
apps/api/src/modules/<feature>/
  <feature>.module.ts       wiring Nest
  <feature>.controller.ts   route + DTO vào, service ra
  <feature>.service.ts      hành vi, một method cho một operation
  <feature>.repository.ts   query Drizzle của riêng feature đó
  <feature>.dto.ts          class-validator cho request/response
  __tests__/
```

Chỉ thêm layer khi nó chứa thứ mà các layer khác không được chứa:

| Layer          | Thêm khi                                | Bỏ qua khi                      |
| -------------- | --------------------------------------- | ------------------------------- |
| `domain/`      | rule thuần có edge case đáng test       | DTO, mapper, getter             |
| service riêng  | một transaction hoặc ≥2 collaborator    | chỉ forward một repository call |
| port/interface | 2 implementation hoặc ranh giới process | một implementation              |

## Đặt tên

- Package `@lean/<area>`; file `kebab-case`; class `PascalCase`; DB `snake_case`.
- Đặt tên theo khái niệm và đơn vị: `timeoutMs`, `mustChangePassword`, `retryBudget`.
- Cấm `data`, `info`, `result`, `helper`, `manager`, `tmp`.

## Response và lỗi

- Controller trả `{ data }` (list: `{ data, meta }`); `AppExceptionFilter`
  toàn cục biến mọi lỗi thành `{ error: { code, message } }`.
- Validate `@Body()`/`@Query()` bằng `validate(Dto)` từ `src/shared/validation.ts`
  (tsx không emit decorator metadata nên global pipe không thấy kiểu DTO).
- Throw `AppError(code, message, status)` với code từ `src/shared/errors.ts`.
- Phân trang: một helper, `buildPageMeta(total, page, limit)`. Không tự viết
  `Math.ceil(total / limit)` trong feature.

## Database

- Schema nằm ở `packages/db/src/schema.ts`; query nằm trong repository của feature.
- Operation ghi nhiều lần dùng một transaction; read không phụ thuộc transaction.
  Bọc trong `DatabaseService.transaction(...)`: mọi repository call bên trong
  đều join transaction, kể cả xuyên feature.
- Để constraint quyết định race (unique email, foreign key) và map lỗi bằng
  `isUniqueViolation` / `isForeignKeyViolation`; read trước không phải là check.
- Cột mới = migration mới (`bun run --filter @lean/db generate`).

## Package UI

- `packages/ui/src/ui/` do shadcn CLI sinh
  (`cd packages/ui && bunx shadcn@latest add <name>`). Không sửa tay;
  ESLint bỏ qua nó.
- `packages/ui/src/*.tsx` (root) là composite viết tay — quy tắc kích thước vẫn
  áp dụng. Import primitive dạng `./ui/<name>`, không dùng alias `@/`.
- `src/index.ts` là surface public duy nhất: `export * from "./ui/<name>"` cho
  primitive, named export cho composite.
- Design token định nghĩa một lần trong `src/globals.css`; app chỉ
  `@import "@lean/ui/globals.css"` và `@source` package.
- Widget chỉ một app dùng để trong `apps/*/components/`; promote lên
  `packages/ui` chỉ khi app thứ hai cần.

## Test

- Unit: `__tests__/<subject>.spec.ts` đặt cạnh subject.
- HTTP: `apps/api/test/*.e2e.spec.ts`, một file mỗi area, boot bằng
  `createTestApp()` từ `apps/api/test/support.ts`.
- Cover cả đường lỗi; test chỉ happy-path là demo, không phải test.
