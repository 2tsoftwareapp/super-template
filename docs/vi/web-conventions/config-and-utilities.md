# Config, helpers và utilities

## Thuật ngữ

Các từ này không thay thế cho nhau:

- **Config** là input làm behavior đổi theo environment/deployment.
- **Constant** là giá trị cố định thuộc một feature hoặc module.
- **Utility** là pure function nhỏ có tên theo concept cụ thể.
- **Helper** không phải một layer. Nếu không đặt được tên tốt hơn, có thể nó chưa
  xứng đáng được extract.
- **Service** trong frontend không phải class. Application behavior nằm ở
  resource hook, action module hoặc transport helper.

## Config rules

Giá trị phụ thuộc environment được đọc gần server boundary nhất có thể:

- `process.env` chỉ xuất hiện trong `next.config.ts`, `proxy.ts`, BFF route
  module, concept-named server config module dưới `apps/<app>/lib/`, hoặc shared
  package server-only;
- browser component chỉ dùng public build-time value khi nó có prefix
  `NEXT_PUBLIC_*`;
- không rải raw `process.env` khắp screen, form hoặc table;
- khi cần nhiều env value, parse/validate shape ở một nơi.

Static feature config đặt gần consumer:

```ts
const PAGE_SIZE = 20;
const STATUSES = ["", "ACTIVE", "BLOCKED"] as const;
```

Chỉ promote lên `apps/<app>/lib/<concept>-config.ts` khi nhiều feature độc lập
trong app cùng dùng. Chỉ promote lên package khi app/package thứ hai cần cùng
contract đó.

Không tạo `config.ts` cho value chỉ dùng một lần. Không giấu business policy
trong frontend config; backend vẫn authoritative.

## Utility rules

Utility phải nhỏ, theo concept cụ thể và tốt nhất là pure:

```text
is-same-origin.ts       -> isSameOrigin
format-file-size.ts     -> formatFileSize
build-login-url.ts      -> buildLoginUrl
```

Tên utility tốt là verb hoặc predicate:

- verb: `formatFileSize`, `buildLoginUrl`;
- predicate: `isSameOrigin`, `hasSession`, `canRetry`;
- factory: `createSecurityContext`.

Tên bị cấm vì quá mơ hồ: `utils.ts`, `helpers.ts`, `common.ts`, `misc.ts`,
`processData`, `handleStuff`, `doAction`.

Pure utility không được lén đọc cookie, gọi fetch, mutate module state hoặc chạm
DOM. Nếu làm một trong các việc đó, đặt tên và vị trí theo side effect: transport
helper, browser hook hoặc screen action.

## Local versus global placement

Dùng owner hẹp nhất có thể:

| Scope                                 | Placement                               | Promotion trigger                               |
| ------------------------------------- | --------------------------------------- | ----------------------------------------------- |
| một component                         | cùng file                               | extraction cải thiện testability hoặc file size |
| một feature                           | `components/<feature>/<concept>.ts`     | nhiều file trong feature cùng dùng              |
| một app                               | `apps/<app>/lib/<concept>.ts`           | nhiều feature độc lập trong app cùng dùng       |
| cả hai app                            | package module                          | app thứ hai thật sự dùng                        |
| visual formatting dùng chung          | `@lean/ui`                              | presentational và không phụ thuộc transport     |
| transport/session behavior dùng chung | `@lean/next-bff`                        | phụ thuộc BFF/client behavior                   |
| environment/schema config             | `@lean/config` hoặc app server boundary | có shared env contract                          |

Không promote vì code “có thể hữu ích sau này”. Consumer thật thứ hai mới là
trigger.

## Service rules

Không tạo `UserService`, `FileService` hoặc singleton service class trong
frontend. Trách nhiệm service được tách cố ý:

- GET/server-state behavior → resource hook;
- mutation gắn với feature → `<feature>-actions.ts` hoặc `use-<feature>-actions.ts`;
- raw transport → `@lean/next-bff/client`;
- business rule → service layer trong `apps/api`.

Dùng action module khi mutation logic có nghĩa nhưng không cần React state. Dùng
hook khi cần coordinate state, polling hoặc lifecycle.

## Constants naming

- Immutable primitive/tuple constant dùng `UPPER_SNAKE_CASE`: `PAGE_SIZE`,
  `PROTECTED_PATHS`.
- Environment/config object dùng camel case với suffix có nghĩa:
  `securityConfig`, `authConfig`.
- Không export mutable module-level object như configuration. Nếu mutation là
  bắt buộc, ownership phải explicit và được ghi rõ.
