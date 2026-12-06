# Module boundaries

## Dependency direction

```text
apps/web ─────┐
              ├─> packages/ui
apps/admin ───┘

apps/web ─────┐
              ├─> packages/next-bff
apps/admin ───┘

packages/ui ──x──> packages/next-bff
```

Mũi tên cuối bị cấm trong target architecture. Design-system package phải dùng
được mà không cần Next.js server, cookie hay endpoint convention.

## `@lean/ui` được chứa gì

Được phép:

- shadcn primitive generated trong `src/ui/`;
- composite presentational viết tay;
- design token và global CSS;
- visual hook như `use-mobile` hoặc `use-dark`;
- view type cần cho component props;
- formatting/display helper không phụ thuộc transport.

Bị cấm:

- endpoint path như `/api/files`;
- `sessionFetch`, `sendJson` hoặc transport helper khác;
- zod API response contract;
- cookie, session, refresh hoặc origin logic;
- giả định về Next.js routing;
- business copy/rule chỉ thuộc một app.

## `@lean/next-bff` được chứa gì

Được phép:

- server BFF proxy/session/security helper;
- browser fetch và mutation helper;
- zod response contract;
- generic async resource hook;
- shared resource hook biết endpoint `/api/...`.

Bị cấm:

- JSX hoặc design-system component;
- navigation, layout hoặc sidebar logic của app;
- backend business rule — phần đó thuộc `apps/api`;
- direct database access.

## App code được chứa gì

Được phép:

- composition và interaction state riêng của feature;
- copy, navigation và layout riêng của app;
- data hook riêng của app khi chưa có app thứ hai dùng;
- BFF route handler mỏng.

Bị cấm:

- browser component gọi backend API trực tiếp;
- direct database access;
- cross-app import;
- reusable abstraction được xây trước khi có consumer thứ hai.

## Rule migration cho data hook

Hook như `useFileList` và `useNotifications` là shared hook có biết transport.
Target home của chúng là `@lean/next-bff`, không phải `@lean/ui`. Khi cần shared
hook mới, đặt đúng chỗ ngay từ đầu. Không copy vị trí transitional hiện tại như
một pattern.
