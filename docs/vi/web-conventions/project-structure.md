# Project structure

## Một web app

`apps/web` và `apps/admin` dùng cùng một shape:

```text
apps/<app>/
  app/
    layout.tsx
    page.tsx
    globals.css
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
    stat-card.tsx
    stats-grid.tsx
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
  hooks/              visual/browser hook only
  globals.css         design token
  index.ts            compatibility barrel
  <composite>.tsx     shared UI viết tay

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
```

Không thêm package cho tới khi có consumer thứ hai. Ưu tiên move một module nhỏ
hơn là tạo thêm workspace.

## Ownership rule

- `app/**/page.tsx` nối data hook, callback và component.
- `app/api/**/route.ts` chỉ forward request qua BFF helper.
- `<feature>-screen.tsx` sở hữu feature orchestration: filter, mutation outcome,
  navigation, toast và error placement.
- Feature view component sở hữu rendering và interaction state local của view đó.
- Shared UI component sở hữu presentation, không biết endpoint.
- Shared data hook sở hữu endpoint path và response validation.
