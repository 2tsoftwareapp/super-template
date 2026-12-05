# Danh mục component

Mọi thứ dưới đây export qua subpath của `@lean/ui`. Import đúng module bạn
dùng; root package chỉ là compatibility barrel và ESLint chặn app code dùng nó.
Không bao giờ đi vào đường dẫn `src/`.

```tsx
import { Button } from "@lean/ui/primitives/button";
import { Card, CardContent } from "@lean/ui/primitives/card";
import { Dialog } from "@lean/ui/primitives/dialog";
import { toast } from "@lean/ui/toast";
```

## Primitive (`src/ui/` — generate bởi `shadcn add`)

### Hành động và form

| Component                             | Dùng                                                                                                     |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `Button`, `ButtonGroup`               | hành động; variant `default` `destructive` `outline` `secondary` `ghost` `link`; size `xs`–`lg`, `icon*` |
| `Form` + `useFormField`               | nối react-hook-form + zod (`FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormMessage`)           |
| `Field`                               | control có label độc lập không cần form (`Field`, `FieldLabel`, `FieldDescription`, `FieldError`)        |
| `Input`, `Textarea`, `Label`          | nhập text                                                                                                |
| `InputGroup`                          | input kèm addon (icon, button, text)                                                                     |
| `InputOTP`                            | nhập mã một lần / PIN                                                                                    |
| `Select`                              | select compound Radix (`SelectTrigger`, `SelectContent`, `SelectItem`)                                   |
| `NativeSelect` (+`Option`,`OptGroup`) | `<select>` native được style — dùng cho `form.register()` trong RHF                                      |
| `Checkbox`, `RadioGroup`, `Switch`    | boolean và chọn-một                                                                                      |
| `Slider`                              | khoảng số                                                                                                |
| `Calendar`                            | lưới chọn ngày react-day-picker                                                                          |
| `Toggle`, `ToggleGroup`               | nút trạng thái nhấn                                                                                      |

::: tip Select vs NativeSelect
`Select` là dropdown Radix đầy đủ (cần `SelectItem`, `onValueChange`).
Với flow `register()` của react-hook-form, starter dùng `NativeSelect` — nó
hoạt động như `<select>` thường.
:::

### Overlay và điều hướng

| Component                                  | Dùng                                                                                  |
| ------------------------------------------ | ------------------------------------------------------------------------------------- |
| `Dialog`, `AlertDialog`, `Drawer`, `Sheet` | modal và panel; `AlertDialog` cho confirm xoá, `Drawer` cho bottom sheet              |
| `DropdownMenu`, `ContextMenu`, `Menubar`   | menu                                                                                  |
| `Popover`, `HoverCard`, `Tooltip`          | nội dung nổi (`Tooltip` cần `TooltipProvider`)                                        |
| `Command`                                  | palette ⌘K (cmdk)                                                                     |
| `NavigationMenu`                           | nav cấp trang                                                                         |
| `Tabs`                                     | section theo tab                                                                      |
| `Accordion`, `Collapsible`                 | đóng/mở                                                                               |
| `Sidebar`                                  | hệ sidebar app đầy đủ (`SidebarProvider`, `SidebarMenu`, `useSidebar`, `useIsMobile`) |
| `Breadcrumb`, `Pagination`                 | định vị                                                                               |
| `ScrollArea`, `Resizable`                  | vùng scroll, pane chia đôi                                                            |

### Dữ liệu và phản hồi

| Component                         | Dùng                                                                           |
| --------------------------------- | ------------------------------------------------------------------------------ |
| `Table`                           | các phần table đã style (`TableHeader`, `TableRow`…)                           |
| `Card`                            | surface (`CardHeader`, `CardTitle`, `CardContent`, `CardFooter`, `CardAction`) |
| `Badge`                           | pill trạng thái                                                                |
| `Avatar`                          | ảnh user kèm fallback                                                          |
| `Item`                            | hàng generic (media + content + actions) — nuôi list và menu                   |
| `Empty`                           | block empty-state                                                              |
| `Kbd`                             | gợi ý phím tắt                                                                 |
| `Chart` + `ChartConfig`           | bọc recharts với màu theme                                                     |
| `Progress`, `Spinner`, `Skeleton` | trạng thái loading                                                             |
| `Separator`, `AspectRatio`        | helper layout                                                                  |
| `Toaster` + `toast`               | toast sonner; `Toaster` mount một lần trong layout                             |
| `Carousel`                        | carousel embla                                                                 |

## Composite (`src/` root — viết tay)

Widget hình-feature mà starter ship. Chúng compose primitive và mang logic
sản phẩm — sửa thoải mái.

| Export                                                                                         | Dùng                                                  |
| ---------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `AuthCard`                                                                                     | card căn giữa cho màn auth                            |
| `LoginForm`, `ChangePasswordForm`                                                              | form auth sẵn dùng (RHF + zod)                        |
| `TextField`, `FormError`                                                                       | input có label + message lỗi                          |
| `emailField`, `nameField`, `passwordField`                                                     | schema zod dùng chung                                 |
| `FilesTable`, `FileUploadForm`, `FileListCard`, `FileUploadCard`, `formatBytes`, `useFileList` | toàn bộ UI feature files                              |
| `NotificationsList`, `NotificationItem`                                                        | list inbox kèm trạng thái chưa đọc                    |
| `ConfirmButton`                                                                                | nút có `AlertDialog` confirm                          |
| `PageHeader`                                                                                   | block title + description của trang                   |
| `Pager`                                                                                        | thanh phân trang prev/next (dùng `Button`)            |
| `EmptyState`, `ErrorRetry`, `SkeletonRows`                                                     | trạng thái của list                                   |
| `Time`, `relativeTime`                                                                         | timestamp theo locale                                 |
| `ThemeToggle`                                                                                  | nút toggle `.dark`                                    |
| `cn`                                                                                           | `clsx` + `tailwind-merge` (re-export từ package `cn`) |

## Chọn chỗ cho UI mới

1. Primitive generic → `bunx shadcn@latest add <name>` trong `packages/ui`.
2. Widget dùng chung cho 2+ bề mặt → composite ở `src/` root.
3. Widget một-app → `components/` của app đó (không bao giờ trong `packages/ui`).

Xem [Thêm component](./adding-components) để có workflow đầy đủ.
