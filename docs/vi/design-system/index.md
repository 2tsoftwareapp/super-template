# Design system

Web và admin dùng chung một component kit: **`@lean/ui`** trong `packages/ui`.
Nó là một registry [shadcn/ui](https://ui.shadcn.com) (style `new-york`, base
colour `neutral`, CSS variables) cộng các widget đã compose mà starter ship
sẵn. Một kit, hai app, không trùng lặp — component viết một lần và import từ
`@lean/ui` ở cả hai console.

## Cách nó được nối

```text
packages/ui/
  components.json     cấu hình shadcn CLI — chạy `shadcn add` Ở ĐÂY, không phải trong app
  src/
    globals.css       mọi design token: màu, radius, font (light + dark)
    ui/               primitive shadcn được generate — không sửa tay
    hooks/            hook được generate (use-mobile) + use-dark
    *.tsx             composite: viết tay, dùng chung giữa các app
    index.ts          surface public — mọi thứ export từ đây
```

Hai layer, hai quy tắc:

| Layer       | Chủ sở hữu                | Quy tắc                                    |
| ----------- | ------------------------- | ------------------------------------------ |
| `src/ui/`   | shadcn CLI (`shadcn add`) | không sửa tay; regenerate thay thế         |
| `src/*.tsx` | bạn                       | composite viết tay, quy tắc ESLint áp dụng |

ESLint bỏ qua `src/ui/` và `src/hooks/` — file generate không bị giới hạn
300 dòng. Mọi thứ khác trong package thì có.

## App làm gì để dùng nó

`app/globals.css` của mỗi app chỉ năm dòng:

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "@lean/ui/globals.css"; /* mọi token nằm trong package */

@source "../../../packages/ui"; /* compile class của package */
```

Đó là toàn bộ contract: token và class component đến từ package, app không
thêm gì. CSS riêng app đặt dưới block đó.

## Dark mode

Một class `.dark` trên `<html>` — không dùng `next-themes`:

- script inline trong mỗi `layout.tsx` áp lựa chọn đã lưu trước first paint
  (không flash);
- `ThemeToggle` toggle class và persist vào `localStorage`;
- `useDark()` (MutationObserver) cho component như `Toaster` bám theo;
- `prefers-reduced-motion` được tôn trọng toàn cục.

## Provider

Hai component phải bọc app một lần, trong `layout.tsx`:

```tsx
import { Toaster } from "@lean/ui/primitives/sonner";
import { TooltipProvider } from "@lean/ui/primitives/tooltip";

<body>
  <TooltipProvider>{children}</TooltipProvider>
  <Toaster />
</body>;
```

`TooltipProvider` cần cho tooltip trong menu `Sidebar` và mọi `Tooltip`;
`Toaster` host các call `toast()`.

## Đặt tên

- Primitive → `ui/<name>.tsx`, named export (`Button`, `DialogContent`…).
- Composite → `<name>.tsx` ở `src/` root, `PascalCase`, một export mỗi file
  khi có thể.
- Tên primitive không bao giờ bị composite dùng lại (`NativeSelect` tồn tại
  cạnh `Select`, `Pager` cạnh `Pagination`, `SkeletonRows` cạnh `Skeleton`).

Tiếp theo: [token](./tokens) · [danh mục component](./components) ·
[thêm component](./adding-components)
