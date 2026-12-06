# Quy ước web

Section này là hợp đồng frontend cho `apps/web`, `apps/admin`, `packages/ui`
và `packages/next-bff`. Nó mở rộng rule chung trong `docs/CONVENTIONS.md`,
không thay thế tài liệu đó.

## Tóm tắt ngắn

- App route compose feature. Route không sở hữu reusable UI.
- `app/api/**/route.ts` là BFF transport mỏng, không chứa business logic.
- `@lean/ui` là design-system presentational.
- `@lean/next-bff` sở hữu session, transport, response contract và shared data hook.
- App code import exact package subpath, không import root barrel.
- API response type derive từ zod contract, không khai báo lại bằng tay.
- Component ở app-local cho tới khi app thứ hai thật sự dùng nó.
- Behavior người dùng nhìn thấy phải được cover bằng UAT, không chỉ typecheck.

## Các file trong bộ chuẩn

| File                                           | Phạm vi                                                    |
| ---------------------------------------------- | ---------------------------------------------------------- |
| [Project structure](./project-structure)       | directory layout và ownership                              |
| [Module boundaries](./module-boundaries)       | package nào được biết gì, dependency đi chiều nào          |
| [Naming](./naming)                             | file, component, hook, callback, type và state             |
| [Config and utilities](./config-and-utilities) | config, helper, utility, service và local/global placement |
| [Component composition](./composition)         | tách page/screen/view và extraction rule                   |
| [Logic layers](./logic-layers)                 | layer nào sở hữu quyết định nào                            |
| [State and effects](./state-and-effects)       | server state, UI state, effects, polling và context        |
| [Error handling](./error-handling)             | error flow và trách nhiệm từng layer                       |
| [Imports](./imports)                           | package subpath, alias và import pattern bị cấm            |
| [BFF routes](./bff-routes)                     | shape của `app/api`, session và security                   |
| [Data fetching](./data-fetching)               | contract, hook, loading, error và mutation                 |
| [Styling](./styling)                           | token, responsive behavior và generated primitive          |
| [Testing](./testing)                           | tổ chức UAT và kỳ vọng cho browser flow                    |
| [Enforcement](./enforcement)                   | rule lint được, review checklist và thứ tự migration       |

## Trạng thái

Đây là chuẩn target. Code hiện tại đã theo phần lớn bộ chuẩn này. Ở những điểm
chưa khớp — đáng chú ý là data hook hiện còn nằm trong `@lean/ui` — hãy xem đó
là migration work, không phải precedent để copy.
