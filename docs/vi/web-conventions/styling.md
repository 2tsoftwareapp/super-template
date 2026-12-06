# Styling

## Token

Design token chỉ nằm một nơi trong `packages/ui/src/globals.css`. `globals.css`
của app import file đó và scan package; app không redefine color token.

Dùng semantic token:

```text
bg-background
text-foreground
text-muted-foreground
bg-card
border-border
text-destructive
```

Không hard-code hex color trong component. Nếu một màu thật sự shared, thêm
token. Nếu chỉ dùng một lần, cần hỏi nó có thuộc design-system không.

## Generated primitive

`packages/ui/src/ui/` do shadcn CLI generate. Không bao giờ sửa tay các file đó.
Thêm/cập nhật bằng CLI, rồi wrap trong composite viết tay khi app cần API ở mức
product.

## Composite component

Composite viết tay nằm ở root của `packages/ui/src` trong khi catalog còn nhỏ.
Chúng compose primitive và sở hữu layout/visual state, nhưng không sở hữu
endpoint logic.

Ví dụ:

```text
file-cards.tsx
files-table.tsx
notifications-list.tsx
page-header.tsx
text-field.tsx
```

## Responsive behavior

Ưu tiên CSS và Tailwind responsive variant hơn JavaScript breakpoint logic. Chỉ
dùng `use-mobile` khi layout không thể biểu diễn bằng CSS.

Table phải có mobile behavior explicit:

- fit viewport bằng cách ẩn cột ít quan trọng, hoặc
- cố ý horizontal scroll với affordance nhìn thấy được.

Accidental overflow là bug.

## Accessibility là một phần của styling

Visual state không được phá accessibility semantics:

- mỗi page có `h1` meaningful;
- input có label;
- error text được nối bằng `aria-describedby`;
- keyboard focus nhìn thấy được;
- control file upload clickable phải là real button hoặc keyboard-operable.
