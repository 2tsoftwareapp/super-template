# Imports

## Package imports from apps

App code must import exact `@lean/ui` subpaths:

```ts
import { Button } from "@lean/ui/primitives/button";
import { PageHeader } from "@lean/ui/components/layout/page-header";
import { toast } from "@lean/ui/lib/toast";
import { emailField } from "@lean/ui/lib/schemas";
```

There is no root barrel — every `@lean/ui` import is an exact subpath grouped
by area: `primitives/*` (generated shadcn), `components/<area>/*` (hand-written
composites), `lib/*` (utilities) and `hooks/*`. Exact subpaths keep page
bundles small and make dependencies visible.

Use exact `@lean/next-bff` entrypoints:

```ts
import { errorMessage, sendJson } from "@lean/next-bff/client";
import { usersResponseSchema } from "@lean/next-bff/contracts";
import { useApiResource } from "@lean/next-bff/resource";
```

Server route handlers import server helpers from the package root when those
helpers are exported there:

```ts
import { badOrigin, proxyWithSession } from "@lean/next-bff";
```

## Imports inside `@lean/ui`

Inside the package, use relative imports:

```ts
import { Button } from "../../ui/button";
import { cn } from "../../lib/cn";
```

Do not import local utilities through an external package name. Do not use the
`@/` app alias inside a package.

## The `@/` alias

`@/` means “inside the current app only”:

```ts
import { useUserList } from "@/components/users/use-user-list";
```

It must not cross into another app or into `packages/*`. Shared code moves to a
package instead of being imported across app boundaries.

## Forbidden patterns

- `@lean/ui` root imports in `apps/web` and `apps/admin`.
- Relative imports that escape a package into another package.
- Browser components importing server-only BFF modules.
- Server route handlers importing React components or client hooks.
- New dependencies of `@lean/ui` on `@lean/next-bff`.

## Internal dependency flow

Inside one feature the direction is:

```text
page.tsx → <feature>-screen.tsx → view components
                              └→ data/action hooks → transport/contracts
```

A view component may import `@lean/ui` primitives/composites and local React
state helpers. It must not import a resource hook just to fetch its own data.
A resource hook may import transport/contracts, but never JSX or view components.

Do not import internals from a sibling feature folder. If `users` needs something
owned by `notifications`, that dependency is a design smell: move the shared
concept to the correct package or pass data/callbacks from the nearest common
screen.

## Import order

Keep this order so ownership is visible at a glance:

1. React/Next imports;
2. third-party libraries;
3. `@lean/*` package imports;
4. `@/` app imports;
5. relative imports;
6. CSS or other side-effect imports.

Use `import type` for type-only imports. Do not rely on side effects from a
module that also exports logic.
