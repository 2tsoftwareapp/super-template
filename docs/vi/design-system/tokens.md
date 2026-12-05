# Token và theme

Mọi design token nằm trong `packages/ui/src/globals.css`, một lần. App import
file đó; không có gì phải đồng bộ giữa web và admin.

## Token màu

Mọi màu tồn tại trong `:root` (light) và `.dark`. Palette là **neutral** —
surface xám, primary gần-đen — nên bất kỳ màu sản phẩm nào cũng đọc như accent
có chủ đích.

| Token                      | Dùng cho                                  |
| -------------------------- | ----------------------------------------- |
| `background`/`foreground`  | surface trang và text body                |
| `card`/`card-foreground`   | card, surface nổi                         |
| `popover`/\*               | surface nổi (menu, tooltip, toast)        |
| `primary`/\*               | màu hành động chính                       |
| `secondary`/\*             | hành động lặng                            |
| `muted`/`muted-foreground` | surface dịu và text phụ                   |
| `accent`/\*                | trạng thái hover và selected              |
| `destructive`/\*           | hành động xoá và nguy hiểm                |
| `border`, `input`, `ring`  | viền, viền form, focus ring               |
| `chart-1` … `chart-5`      | năm màu series của chart (recharts)       |
| `sidebar`/\*               | palette của component `Sidebar` (9 token) |

Utility class map 1:1: `bg-primary`, `text-muted-foreground`,
`border-border`, `ring-ring/50`…

## Radius

`--radius: 0.625rem` là gốc; `radius-sm/md/lg/xl` suy ra từ nó
(`-4px`, `-2px`, `+0`, `+4px`). Đổi một biến là đổi hình dáng cả kit.

## Typography

```css
--font-sans: var(--font-vietnam), ui-sans-serif, system-ui, sans-serif;
--font-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, monospace;
--font-serif: ui-serif, Georgia, serif;
```

`--font-vietnam` do `next/font` inject (Be Vietnam Pro, subset latin +
vietnamese, self-host — không có font CDN runtime). Đổi kiểu chữ khác thì sửa
call `next/font` trong mỗi `app/layout.tsx`; token vẫn hợp lệ.

## Đổi theme

1. Paste một theme từ [ui.shadcn.com/themes](https://ui.shadcn.com/themes)
   đè lên block `:root` và `.dark` trong `packages/ui/src/globals.css`.
2. Giữ nguyên mapping `@theme inline` và `@custom-variant dark`.
3. Xong — hai app đổi theme cùng lúc.

::: warning Một nguồn sự thật
Không bao giờ định nghĩa token màu trong `globals.css` của app. Nếu một màu
chỉ tồn tại cho một app, viết class literal trên phần tử đó thay thế.
:::

## Motion

`tw-animate-css` cung cấp animation enter/exit mà các primitive dùng. Block
`prefers-reduced-motion` cuối `globals.css` ép mọi animation về ~0 ms cho
user yêu cầu — đừng xoá nó.
