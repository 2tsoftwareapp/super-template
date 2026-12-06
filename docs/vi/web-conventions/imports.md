# Imports

## Package import từ app

App code phải import exact `@lean/ui` subpath:

```ts
import { Button } from "@lean/ui/primitives/button";
import { PageHeader } from "@lean/ui/components/layout/page-header";
import { toast } from "@lean/ui/lib/toast";
import { emailField } from "@lean/ui/lib/schemas";
```

Không có root barrel — mọi import `@lean/ui` là exact subpath theo area:
`primitives/*` (shadcn generated), `components/<area>/*` (composite viết tay),
`lib/*` (utility) và `hooks/*`. Exact subpath giữ bundle nhỏ và làm dependency
hiện rõ.

Dùng exact `@lean/next-bff` entrypoint:

```ts
import { errorMessage, sendJson } from "@lean/next-bff/client";
import { usersResponseSchema } from "@lean/next-bff/contracts";
import { useApiResource } from "@lean/next-bff/resource";
```

Server route handler import server helper từ package root khi helper đó được
export ở root:

```ts
import { badOrigin, proxyWithSession } from "@lean/next-bff";
```

## Import bên trong `@lean/ui`

Trong package, dùng relative import:

```ts
import { Button } from "../../ui/button";
import { cn } from "../../lib/cn";
```

Không import local utility qua external package name. Không dùng alias `@/` của
app bên trong package.

## Alias `@/`

`@/` nghĩa là “trong app hiện tại”:

```ts
import { useUserList } from "@/components/users/use-user-list";
```

Nó không được cross sang app khác hoặc vào `packages/*`. Code dùng chung phải
move vào package thay vì import xuyên app boundary.

## Pattern bị cấm

- Import root `@lean/ui` trong `apps/web` và `apps/admin`.
- Relative import thoát khỏi package này sang package khác.
- Browser component import server-only BFF module.
- Server route handler import React component hoặc client hook.
- Dependency mới của `@lean/ui` vào `@lean/next-bff`.

## Internal dependency flow

Trong một feature, direction là:

```text
page.tsx → <feature>-screen.tsx → view components
                              └→ data/action hooks → transport/contracts
```

View component được import `@lean/ui` primitive/composite và local React state
helper. Nó không được import resource hook chỉ để tự fetch data. Resource hook
được import transport/contracts, nhưng không bao giờ import JSX hay view component.

Không import internals từ sibling feature folder. Nếu `users` cần thứ thuộc
`notifications`, dependency đó là design smell: move shared concept vào đúng
package hoặc truyền data/callback từ nearest common screen.

## Import order

Giữ thứ tự này để ownership nhìn rõ ngay:

1. React/Next import;
2. third-party library;
3. `@lean/*` package import;
4. `@/` app import;
5. relative import;
6. CSS hoặc side-effect import khác.

Dùng `import type` cho type-only import. Không dựa vào side effect của một module
cũng export logic.
