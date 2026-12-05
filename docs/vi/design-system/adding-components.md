# Thêm component

## Thêm một primitive shadcn

Chạy CLI **bên trong `packages/ui`** — đó là nơi có `components.json`:

```bash
cd packages/ui
bunx shadcn@latest add date-picker
```

File rơi vào `src/ui/` và registry dependency tự resolve. Export pattern
`@lean/ui/primitives/*` của package expose trực tiếp chúng — không cần sửa barrel.

::: warning Giữ code generate nguyên bản
Không sửa tay `src/ui/*` — một lần `shadcn add` ghi đè sau này sẽ mất thay
đổi. Mở rộng primitive bằng cách bọc nó trong composite, hoặc vá registry
upstream.
:::

### Quirk của registry mà repo này đã xử lý

- Alias `utils` là package npm `cn` (`cn` chính thức của shadcn-ui), không
  phải `@/lib/utils` — file mới đã import đúng sẵn.
- Registry emit import alias `@/`; `components.json` của repo map chúng vào
  package và codebase viết lại thành đường dẫn tương đối `./` và `../hooks/`,
  vì `@/` resolve theo tsconfig của _app tiêu thụ_, không phải package. Nếu
  bạn thêm component bằng tay (không qua CLI), viết import tương đối ngay từ
  đầu. Cả hai kiểu đều hoạt động vì tsconfig của app đã map `@/ui/*` và
  `@/hooks/*` về package.
- `Select` (Radix) và `NativeSelect` (`<select>` được style) là hai component
  khác nhau — chọn theo use case, xem [danh mục](./components).

## Viết một composite

Composite là widget viết tay ở `src/` root, compose các primitive. Quy tắc
`AGENTS.md` áp dụng: một export mỗi file, tên kebab-case, ≤300 dòng, sạch
ESLint.

```tsx
// src/note-card.tsx
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export function NoteCard({ title, body }: { title: string; body: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>{body}</CardContent>
    </Card>
  );
}
```

Import sibling bằng đường dẫn tương đối (`./ui/card`, `./note-card`). File sau
đó có sẵn qua `@lean/ui/note-card`; không cần sửa barrel. Nếu composite cần API
chỉ-browser, đánh dấu file `"use client"` như các file khác.

## Verify

```bash
bun run --filter @lean/ui typecheck
bun run --filter @lean/admin build   # compile kit qua một app thật
bun run format:check
```

`bun run check` cover lint + typecheck + test toàn repo.

## Promote component app-local

Khi bề mặt thứ hai cần component vốn bắt đầu trong `apps/*/components/`:

1. Chuyển nó sang `packages/ui/src/<name>.tsx`.
2. Trỏ lại import primitive về `./ui/*`.
3. Chuyển các app sang import subpath `@lean/ui/<name>`.

Đừng copy — cả mục đích của package là một implementation duy nhất.
