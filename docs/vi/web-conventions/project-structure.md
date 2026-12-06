# Project structure

## Một web app

`apps/web` và `apps/admin` dùng cùng một shape:

```text
apps/<app>/
  app/
    layout.tsx
    error.tsx
    global-error.tsx
    not-found.tsx
    globals.css
    (<surface-type>)/
      layout.tsx          khi surface sở hữu chrome
      loading.tsx         khi cần instant feedback
      error.tsx           khi chrome của surface cần tồn tại khi render lỗi
      page.tsx
      <feature>/page.tsx
    api/
      <resource>/route.ts
      <resource>/[id]/route.ts
      <resource>/[id]/<action>/route.ts
  components/
    site-header.tsx
    <feature>/
      <feature>-screen.tsx
      <feature>-<part>.tsx
      use-<feature>-<concern>.ts
  lib/
    <concept>.ts
    <concept>-config.ts
  proxy.ts
  next.config.ts
```

`app/` là routing và composition. `components/` là UI và feature state riêng của
app. `lib/` là logic nhỏ, không phải React, chỉ app đó dùng.

## Route group

Group browser page theo surface type bằng Next.js route group; dấu ngoặc không
đổi URL. Feature segment nằm bên trong group.

Grouping hiện tại:

```text
apps/web/app/
  (public)/page.tsx                  landing
  (auth)/login|register|...          credential flow
  (app)/account|files|notifications  signed-in user surface
  api/                               BFF transport, nằm ngoài page group

apps/admin/app/
  (auth)/login                       credential flow
  (console)/page.tsx                 dashboard
  (console)/account|files|jobs|...   authenticated console surface
  api/                               BFF transport, nằm ngoài page group
```

Rule:

- group theo lifecycle/surface type trước, rồi tới feature;
- không tạo folder ảnh hưởng URL chỉ để organize code;
- group layout sở hữu chrome dùng chung của surface type đó;
- `apps/admin/app/(console)/layout.tsx` sở hữu sidebar shell nên auth page không
  cần pathname conditional;
- `api/` nằm ngoài page group vì nó là transport, không phải visual surface;
- không group component theo technical type như `forms/` hay `tables/`; group
  theo feature dưới `components/<feature>/`.

## Layout hierarchy và route state

Next.js layout là architectural boundary, không chỉ là wrapper.

Ownership đi từ trên xuống:

- root `app/layout.tsx` sở hữu `<html>`, `<body>`, font, theme bootstrap,
  global provider, toaster và chrome thật sự global;
- layout của route group sở hữu chrome và semantic content region dùng chung
  của surface type đó;
- page/screen chỉ sở hữu feature content.

Ownership hiện tại:

- web `(auth)/layout.tsx` center credential flow trong `<main>`; `AuthCard`
  chỉ là card/frame và không render thêm `<main>`;
- web `(app)/layout.tsx` sở hữu content width, padding và `<main>` của
  signed-in user surface;
- admin `(console)/layout.tsx` chọn `AppShell`; shell sở hữu sidebar, console
  header và `<main>` của console. `SidebarInset` chính là semantic `<main>` đó,
  nên shell content dùng `<div>` bên trong thay vì nest thêm `<main>`;
- các surface đứng một mình như landing page của web và root error/not-found
  có thể tự sở hữu `<main>` vì không có layout hẹp hơn làm việc đó.

Rule:

- mỗi rendered page chỉ có đúng một `<main>`;
- dùng nested layout thay vì `usePathname()` conditional để thêm hoặc ẩn
  chrome;
- layout và page mặc định là server component; client component bắt đầu ở
  screen/view cần interaction;
- query value đi vào qua prop `searchParams` của server page, repeated value được
  normalize bằng `firstSearchParam`, rồi truyền xuống client screen như
  serializable prop; chỉ dùng client `useSearchParams()` khi không có server
  boundary nào sở hữu được value đó;
- root metadata sở hữu title template của app; leaf route chỉ export
  title/description riêng;
- thêm `loading.tsx` ở surface group khi navigation cần skeleton tức thì; nó
  là route-transition placeholder thô và không fetch data. Vì resource data hiện
  load trong client hook, screen vẫn sở hữu loading state riêng của resource;
  giữ route skeleton rẻ thay vì duplicate từng pixel của screen;
- thêm `error.tsx` ở group hẹp nhất mà chrome của nó cần tồn tại khi lỗi; nó
  report error, dùng `reset()`, chỉ expose digest an toàn và không expose raw
  error detail;
- root `error.tsx` và `not-found.tsx` là fallback cho các lỗi/thất lạc thoát ra
  ngoài boundary hẹp hơn; admin console dùng catch-all cùng `(console)/not-found.tsx`
  để 404 của signed-in console vẫn giữ shell; `global-error.tsx` là fallback
  catastrophic khi chính root layout fail nên nó sở hữu `<html>/<body>` tối thiểu;
- chỉ dùng `template.tsx` khi cố ý remount subtree state mỗi navigation, ví dụ
  enter animation; nếu không dùng `layout.tsx`.

CSP nonce theo request cố ý làm các route dynamic server-rendered. Tradeoff bảo
mật này quan trọng hơn static prerendering; không remove nó chỉ để public page
thành static.

## Hai app hiện tại

```text
apps/web/
  components/
    account/profile-form.tsx
    auth/reset-password-form.tsx
    site-header.tsx

apps/admin/
  components/
    app-shell.tsx
    app-sidebar.tsx
    site-header.tsx
    user-menu.tsx
    dashboard/
    jobs/
    users/
    notifications/
```

Không tạo `components/common/` hay `components/shared/`. Nếu nhiều feature trong
cùng một app cần một component, đặt ở parent chung gần nhất. Nếu cả hai app cần,
promote lên `@lean/ui` khi nó presentational hoặc `@lean/next-bff` khi nó là
transport/data logic.

## Shared package

```text
packages/ui/src/
  ui/                 shadcn primitive generated; không sửa tay
  components/<area>/  composite viết tay theo domain
                     (auth, files, notifications, feedback, layout, forms)
  lib/                cn, toast, zod field schema, formatter nhỏ
  hooks/              visual/browser hook only
  globals.css         design token

packages/next-bff/src/
  backend.ts          server-side API transport
  client.ts           browser fetch helper
  contracts.ts        zod API response contract
  cookies.ts
  origin.ts
  routes.ts
  security.ts
  session.ts
  use-api-resource.ts generic async resource hook
  ...                    config, actions, return-path và resource hooks
```

Không thêm package cho tới khi có consumer thứ hai. Ưu tiên move một module nhỏ
hơn là tạo thêm workspace.

## Ownership rule

- `app/**/page.tsx` nối metadata, route params và search params đã normalize
  vào feature screen.
- `app/api/**/route.ts` chỉ forward request qua BFF helper.
- `<feature>-screen.tsx` sở hữu feature orchestration: filter, mutation outcome,
  navigation, toast và error placement.
- Feature view component sở hữu rendering và interaction state local của view đó.
- Shared UI component sở hữu presentation, không biết endpoint.
- Shared data hook sở hữu endpoint path và response validation.
