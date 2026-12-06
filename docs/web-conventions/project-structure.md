# Project structure

## One web app

`apps/web` and `apps/admin` use the same shape:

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

`app/` is routing and composition. `components/` is app-specific UI and feature
state. `lib/` is small app-local non-React logic.

## The two existing apps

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

Do not create `components/common/` or `components/shared/`. If several features
in one app need a component, keep it at the nearest common feature parent. If
both apps need it, promote it to `@lean/ui` when it is presentational or to
`@lean/next-bff` when it is transport/data logic.

## Shared packages

```text
packages/ui/src/
  ui/                 generated shadcn primitives; never hand-edit
  hooks/              visual/browser hooks only
  globals.css         design tokens
  index.ts            compatibility barrel
  <composite>.tsx     hand-written shared UI

packages/next-bff/src/
  backend.ts          server-side API transport
  client.ts           browser fetch helpers
  contracts.ts        zod API response contracts
  cookies.ts
  origin.ts
  routes.ts
  security.ts
  session.ts
  use-api-resource.ts generic async resource hook
```

Do not add a package until a second consumer exists. Prefer moving one small
module over creating a new workspace.

## Ownership rules

- `app/**/page.tsx` wires data hooks, callbacks and components together.
- `app/api/**/route.ts` forwards requests through the BFF helpers only.
- `<feature>-screen.tsx` owns feature orchestration: filters, mutation outcomes,
  navigation, toast and error placement.
- Feature view components own rendering and interaction state local to that view.
- Shared UI components own presentation, not endpoint knowledge.
- Shared data hooks own endpoint paths and response validation.
