# Project structure

## One web app

`apps/web` and `apps/admin` use the same shape:

```text
apps/<app>/
  app/
    layout.tsx
    error.tsx
    global-error.tsx
    not-found.tsx
    globals.css
    (<surface-type>)/
      layout.tsx          when the surface owns chrome
      loading.tsx         when instant feedback is useful
      error.tsx           when surface chrome should survive render errors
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

`app/` is routing and composition. `components/` is app-specific UI and feature
state. `lib/` is small app-local non-React logic.

## Route groups

Group browser pages by surface type with Next.js route groups; parentheses do
not change the URL. Feature segments remain inside the group.

Current grouping:

```text
apps/web/app/
  (public)/page.tsx                  landing
  (auth)/login|register|...          credential flows
  (app)/account|files|notifications  signed-in user surface
  api/                               BFF transport, outside page groups

apps/admin/app/
  (auth)/login                       credential flow
  (console)/page.tsx                 dashboard
  (console)/account|files|jobs|...   authenticated console surface
  api/                               BFF transport, outside page groups
```

Rules:

- group by lifecycle/surface type first, then feature;
- do not create URL-affecting folders just for code organization;
- a group layout owns chrome shared by that surface type;
- `apps/admin/app/(console)/layout.tsx` owns the sidebar shell, so auth pages do
  not need pathname conditionals;
- `api/` stays outside page groups because it is transport, not a visual surface;
- do not group components by technical type such as `forms/` or `tables/`; group
  those by feature under `components/<feature>/`.

## Layout hierarchy and route states

Next.js layouts are architectural boundaries, not just wrappers.

Ownership is top-down:

- the root `app/layout.tsx` owns `<html>`, `<body>`, fonts, theme bootstrap,
  global providers, toaster and truly global chrome;
- a route-group layout owns chrome and the semantic content region shared by
  that surface type;
- a page or screen owns feature content only.

Current surface ownership:

- web `(auth)/layout.tsx` centers credential flows in `<main>`; `AuthCard` is
  only the card/frame and must not render another `<main>`;
- web `(app)/layout.tsx` owns the signed-in user content width, padding and
  `<main>`;
- admin `(console)/layout.tsx` selects `AppShell`; the shell owns sidebar,
  console header and the console `<main>`. `SidebarInset` is that semantic
  `<main>`, so shell content uses an inner `<div>` rather than nesting another
  `<main>`;
- standalone surfaces such as the web landing page and root error/not-found
  page may own their own `<main>` because no narrower layout does.

Rules:

- exactly one `<main>` exists in the rendered page;
- use nested layouts instead of `usePathname()` conditionals to add or hide
  chrome;
- layouts and pages are server components by default; client components start
  at the screen/view that needs interaction;
- route query values enter through the server page's `searchParams` prop, where
  repeated values are normalized with `firstSearchParam` before being passed to
  the client screen as serializable props; use client `useSearchParams()` only
  when no server boundary can own the value;
- root metadata owns the app title template; leaf routes export only their
  specific title/description;
- add `loading.tsx` at the surface group when navigation needs an immediate
  skeleton; it is a coarse route-transition placeholder and does not fetch data.
  Because resource data currently loads in client hooks, screens still own their
  resource-specific loading state; keep route skeletons cheap rather than
  duplicating every screen pixel-for-pixel;
- add `error.tsx` at the narrowest group whose chrome should survive the
  failure; it reports the error, uses `reset()`, exposes at most the safe digest
  and never exposes raw error details;
- root `error.tsx` and `not-found.tsx` are the fallback for escapes outside a
  narrower boundary; admin console uses a catch-all plus `(console)/not-found.tsx`
  so signed-in console 404s keep their shell; `global-error.tsx` is the
  catastrophic fallback when the root layout itself fails and therefore owns a
  minimal `<html>/<body>` shell;
- use `template.tsx` only when intentionally remounting subtree state on every
  navigation, such as an enter animation; otherwise use `layout.tsx`.

The per-request CSP nonce intentionally makes routes dynamic server-rendered.
That security tradeoff takes precedence over static prerendering; do not remove
it only to make the public pages static.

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
    dashboard/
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
  components/<area>/  hand-written composites by domain
                     (auth, files, notifications, feedback, layout, forms)
  lib/                cn, toast, zod field schemas, small formatters
  hooks/              visual/browser hooks only
  globals.css         design tokens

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
  ...                    config, actions, return-path and resource hooks
```

Do not add a package until a second consumer exists. Prefer moving one small
module over creating a new workspace.

## Ownership rules

- `app/**/page.tsx` wires metadata, route params and normalized search params
  into the feature screen.
- `app/api/**/route.ts` forwards requests through the BFF helpers only.
- `<feature>-screen.tsx` owns feature orchestration: filters, mutation outcomes,
  navigation, toast and error placement.
- Feature view components own rendering and interaction state local to that view.
- Shared UI components own presentation, not endpoint knowledge.
- Shared data hooks own endpoint paths and response validation.
