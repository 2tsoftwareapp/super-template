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

The last arrow is forbidden in the target architecture. A design-system package
must remain usable without a Next.js server, cookies or endpoint conventions.

## What `@lean/ui` may contain

Allowed:

- generated shadcn primitives in `src/ui/`;
- hand-written presentational composites;
- design tokens and global CSS;
- visual hooks such as `use-mobile` or `use-dark`;
- view types needed by component props;
- formatting/display helpers with no transport dependency.

Forbidden:

- endpoint paths such as `/api/files`;
- `sessionFetch`, `sendJson` or other transport helpers;
- zod API response contracts;
- cookie, session, refresh or origin logic;
- Next.js routing assumptions;
- business copy or rules owned by one application.

## What `@lean/next-bff` may contain

Allowed:

- server BFF proxy/session/security helpers;
- browser fetch and mutation helpers;
- zod response contracts;
- generic async resource hooks;
- shared resource hooks that know `/api/...` endpoint paths.

Forbidden:

- JSX or design-system components;
- app navigation, layout or sidebar logic;
- backend business rules, which belong in `apps/api`;
- direct database access.

## What app code may contain

Allowed:

- feature-specific composition and interaction state;
- app-specific copy, navigation and layout;
- app-specific data hooks when no second app needs them;
- thin BFF route handlers.

Forbidden:

- direct backend API calls from browser components;
- direct database access;
- cross-app imports;
- reusable abstractions built before a second consumer exists.

## Data-hook migration rule

Hooks such as `useFileList` and `useNotifications` are transport-aware shared
hooks. Their target home is `@lean/next-bff`, not `@lean/ui`. When a new shared
hook is needed, put it there from the start. Do not copy the current transitional
location as a pattern.
