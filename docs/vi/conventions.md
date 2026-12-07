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

## README orientation cục bộ

Mỗi app, package và feature folder sở hữu behavior đều có một `README.md`.
Folder thuần structural không cần file này.

File này là orientation cho agent hoặc maintainer đọc trước khi sửa, không
phải bản copy của convention chung. Giữ đủ ngắn để đọc trước khi edit, thường
dưới 40 dòng, và chỉ ghi fact cục bộ:

```
# <Feature hoặc package>

<một câu về ownership>

## Owns / Does not own
## Shape
## Invariants and gotchas
## Verification
```

Dùng `Does not own` khi boundary đó dễ bị vi phạm. Khi một change move
ownership hoặc thêm invariant cục bộ không hiển nhiên, cập nhật README trong
cùng change đó.

## Documentation cho utility

Không tạo README riêng cho từng file helper. Documentation nên nằm đúng nơi
người đọc đã ở đó:

- một JSDoc module/export header ngắn trong chính helper khi ownership,
  input, edge case hoặc usage boundary chưa hiển nhiên;
- một dòng catalog trong `README.md` của folder khi folder có nhiều module
  concept-named;
- focused test làm executable usage example cho branching behavior.

Document riêng chỉ hợp lý khi unit đó là một mini-module có workflow mà nhiều
consumer phải follow; lúc đó hãy tạo feature-shaped folder với README riêng
thay vì `foo.ts` cộng `foo.README.md`.

## Comment

Comment giải thích vì sao một quyết định không hiển nhiên lại đúng. Tên, type
và test đã nói phần code làm gì. Không kể lại dòng kế tiếp, không nhắc lại
type, không giữ code bị comment-out.

- Hook/action/utility exported ở package chỉ cần một câu JSDoc ngắn khi
  contract chưa rõ từ type.
- React component thường không cần comment. Container/boundary có thể có một
  câu khi ownership không hiển nhiên.
- Comment prop chỉ dành cho semantics mà type không diễn đạt được, ví dụ
  contract `string | null` của error.
- Inline comment giải thích invariant, quyết định security, protocol quirk,
  race và workaround cố ý. Đặt phía trên statement.
- Section comment chỉ dùng trong barrel/generated catalog khi section đó thật
  sự có nghĩa.
- Không merge TODO/FIXME/HACK. Ghi limitation vào docs hoặc issue.
- Generated file giữ nguyên comment upstream; không restyle chúng.

Tốt:

```ts
// 204 responses have no body; wrapping them as JSON breaks the client contract.
```

Không tốt:

```ts
// increment the page
setPage(page + 1);
```

## Biến môi trường

Mỗi biến có một owner và đúng một classification: secret, server config,
deployment URL, browser public value hoặc test-only value.

- Tên dùng `SCREAMING_SNAKE_CASE`. Giá trị expose ra browser bắt đầu bằng
  `NEXT_PUBLIC_` và không bao giờ là secret.
- Suffix phải mang nghĩa: `_URL` cho full URL, `_ORIGIN` cho origin,
  `_SECRET`/`_KEY`/`_TOKEN` cho credential, `_BYTES` cho byte size, `_MS` hoặc
  `_SECONDS` cho thời gian, `_TTL` cho duration như `15m`.
- Biến của API/worker validate một lần khi boot trong `@lean/config`. Giá trị
  server-only của Next/BFF được đọc trong concept-named config module, không
  đọc trong React module, screen, form hoặc table.
- `NEXT_PUBLIC_*` chỉ cho giá trị không-secret mà browser component thật sự
  cần. Link được server-render không cần public prefix.
- Mọi biến mới phải cập nhật `.env.example` bằng placeholder và, nếu nó là
  operational config, cập nhật `docs/guide/configuration.md`. Secret production
  không bao giờ có giá trị thật trong git.
- Boolean string parse explicit (`"true"`/`"false"` hoặc schema transform),
  không dựa vào truthiness.
- Không log env value. Không reuse một biến cho hai nghĩa khác nhau giữa các
  surface.

Một biến mới chưa done nếu chưa có classification, owner, validation/default,
entry trong `.env.example`, operational docs và quyết định browser exposure.

## Constant

- Primitive, tuple, list và lookup map immutable dùng `UPPER_SNAKE_CASE`:
  `PAGE_SIZE`, `POLL_MS`, `USER_ROLES`, `STATUS_CLASSES`.
- Constant có đơn vị phải mang đơn vị: `SEARCH_DELAY_MS`, `MAX_UPLOAD_BYTES`.
- Default form state là `DEFAULT_VALUES` hoặc `DEFAULT_FORM_VALUES`, không
  phải `EMPTY`.
- Runtime value derive từ env là config value, không phải constant: dùng camel
  case có nghĩa như `adminUrl` hoặc `securityConfig`.
- React component, context và type vẫn dùng `PascalCase`.
- Constant nằm ở owning module gần nhất. Chỉ promote khi có consumer thật thứ
  hai. Không tạo `constants.ts` catch-all.
- Dùng `as const` cho tuple và lookup map immutable. `Object.freeze` không bắt
  buộc cho internal constant thông thường.
- Chỉ extract literal khi nó có domain meaning, bị lặp, phải sync với nơi khác,
  hoặc có unit dễ đọc sai.

## Enum và choice list

Không dùng TypeScript `enum`. Dùng `as const` tuple cộng union type, và dùng
`z.enum` ở runtime boundary:

```ts
export const USER_ROLES = ["USER", "ADMIN"] as const;
export type UserRole = (typeof USER_ROLES)[number];
```

Tách ba khái niệm:

1. Domain/wire value do backend sở hữu: `USER_ROLES`, `JOB_STATUSES`.
2. UI filter option, có thể chứa sentinel như `""`: `USER_STATUS_FILTERS`,
   `JOB_STATUS_FILTERS`.
3. Client input choice, có thể hẹp hơn toàn bộ giá trị backend:
   `ENQUEUEABLE_JOB_TYPES`.

Không bao giờ đưa filter sentinel vào domain list. Label là lookup map, không
phải wire value. Duplicate nhỏ qua process boundary API/frontend là chấp nhận
được, nhưng tên và giá trị phải cùng nghĩa; trong cùng một frontend surface,
literal choice bị lặp phải derive từ một exported list.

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

### Tên vật lý và phân loại bảng

Tên vật lý dùng tiếng Anh `snake_case`, chữ thường, tối đa 63 byte. Prefix chỉ
xuất hiện trong database; không đưa vào Drizzle export hay đường dẫn API. Giữ
danh từ số nhiều như `m_users` cho cả bảng mới.

| Prefix | Loại                                       | Khi sử dụng                                                |
| ------ | ------------------------------------------ | ---------------------------------------------------------- |
| `m_`   | Master / マスタ                            | Danh tính hoặc dữ liệu tham chiếu được quản lý lâu dài     |
| `t_`   | Transaction / トランザクション             | Sự kiện, yêu cầu hoặc trạng thái vận hành cần lưu          |
| `w_`   | Work / ワーク                              | Dữ liệu trung gian tái tạo được, có chính sách dọn rõ ràng |
| `v_`   | View / ビュー                              | SQL view thật, không phải bảng thường                      |
| `mv_`  | Materialized view / マテリアライズドビュー | Kết quả truy vấn vật hóa, có chính sách refresh            |

Phân loại theo mục đích, không theo tần suất cập nhật. Master vẫn có thể thay đổi.
Session là bản ghi bảo mật có thẩm quyền dù có hạn dùng, không phải dữ liệu work.
Queue giữ retry, kết quả và lịch sử lỗi nên dùng `t_`. Không tạo bảng work/view
chỉ để đủ prefix. Bảng tổng hợp, lịch sử hoặc liên kết dùng `t_` trừ khi vòng đời
được ghi rõ cho thấy cần loại khác; repo không bổ sung quy ước `s_`, `h_`, `r_`.

| Tên logic                           | Bảng vật lý         | Drizzle export   |
| ----------------------------------- | ------------------- | ---------------- |
| Người dùng / 利用者                 | `m_users`           | `users`          |
| Phiên / セッション                  | `t_sessions`        | `sessions`       |
| Đặt lại mật khẩu / パスワード再設定 | `t_password_resets` | `passwordResets` |
| Tệp tải lên / アップロード          | `t_files`           | `files`          |
| Thông báo / 通知                    | `t_notifications`   | `notifications`  |
| Tác vụ / ジョブ                     | `t_jobs`            | `jobs`           |

- Cột chung thống nhất: `id`, `<entity>_id`, `created_at`, `updated_at`; thời điểm
  dùng `_at`, số byte dùng `_bytes`, boolean dùng `is_`/`has_` khi phù hợp.
- Giữ các cột có nghĩa như `role`, `status`, `type`; không đổi sang romaji hay mã
  số `kbn`/`cd` nếu nghiệp vụ không yêu cầu.
- Index/constraint chứa tên bảng vật lý và hậu tố `_idx`, `_key`, `_unique`,
  `_pkey`, `_fk`. Theo tên constraint Drizzle sinh, không trộn thêm hệ `i_`/`k_`.
- Migration journal nội bộ của Drizzle do công cụ quản lý, không áp prefix này.
- Raw SQL nội bộ nội suy table object Drizzle (`sql\`UPDATE ${jobs} ...\``);
  SQL vận hành dùng tên vật lý.
- `packages/db/src/__tests__/schema.spec.ts` kiểm tra danh mục bảng.

Quy ước dự án tham khảo [GiXo](https://www.gixo.jp/blog/12383/) và
[Future Architect](https://future-architect.github.io/arch-guidelines/documents/forDB/postgresql_guidelines.html),
không phải chuẩn bắt buộc chung cho mọi công ty Nhật. Hai nguồn phân loại master,
transaction, work theo mục đích; GiXo còn nêu prefix view/materialized view.

## Package UI

Hợp đồng frontend chi tiết nằm ở
[Web conventions](./web-conventions/). Các rule tóm tắt ở đây vẫn áp dụng:

- `packages/ui/src/ui/` do shadcn CLI sinh
  (`cd packages/ui && bunx shadcn@latest add <name>`). Không sửa tay;
  ESLint bỏ qua nó.
- `packages/ui/src/*.tsx` (root) là composite viết tay — quy tắc kích thước vẫn
  áp dụng. Import primitive dạng `./ui/<name>`, không dùng alias `@/`.
- App code import exact subpath như `@lean/ui/primitives/button` hoặc
  `@lean/ui/page-header`; `src/index.ts` chỉ là compatibility barrel.
- Design token định nghĩa một lần trong `src/globals.css`; app chỉ
  `@import "@lean/ui/globals.css"` và `@source` package.
- Widget chỉ một app dùng để trong `apps/*/components/`; promote lên
  `packages/ui` chỉ khi app thứ hai cần.

## Test

- Unit: `__tests__/<subject>.spec.ts` đặt cạnh subject.
- HTTP: `apps/api/test/*.e2e.spec.ts`, một file mỗi area, boot bằng
  `createTestApp()` từ `apps/api/test/support.ts`.
- Cover cả đường lỗi; test chỉ happy-path là demo, không phải test.
