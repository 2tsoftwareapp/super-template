# Component composition

## Page file là route entry, không phải god file

`app/(<surface-type>)/<feature>/page.tsx` là entry point của framework. Nó nối route với screen.
Nó không phải chỗ để chứa table, form, mutation hay các nhánh render lặp lại.

Một page đơn giản có thể compose static content trực tiếp. Một page interactive
nên mỏng:

```tsx
import { UsersScreen } from "@/components/users/users-screen";

export default function UsersPage() {
  return <UsersScreen />;
}
```

Một page file trở thành god file khi nó bắt đầu làm nhiều việc cùng lúc: giữ
filter state, gọi mutation, render table, render dialog, format row và quyết
định error policy. Hãy tách trước khi chuyện đó xảy ra. Về mặt review, một
`page.tsx` interactive quanh mốc 80 dòng thường đã cần extract screen hoặc view.

## Ba layer component của frontend

```text
page.tsx                  route entry
  └─ <feature>-screen.tsx orchestration/container
       ├─ data hooks      server state và endpoint behavior
       └─ view components rendering và local interaction state
            └─ @lean/ui   shared primitive/composite presentational
```

### 1. Route entry

Chỉ sở hữu:

- metadata, route params và route query value đã normalize khi nó là server
  component;
- chọn screen cho route;
- static composition cho page thật sự static.

Không sở hữu:

- endpoint path;
- mutation implementation;
- table column;
- form validation schema;
- cây conditional rendering lớn.

### 2. Screen/container

`<feature>-screen.tsx` là client-side orchestrator. Nó sở hữu:

- search/filter/pagination UI state;
- nối interactive filter/pagination state vào data hook;
- gọi mutation;
- quyết định success toast, navigation và retry behavior;
- compose toolbar, content, dialog và error state.

Nó không implement row rendering, field rendering hay chi tiết primitive layout.
Những phần đó thuộc view component.

### 3. View component

`users-table.tsx`, `user-create-form.tsx` và các component tương tự là controlled
view. Chúng nhận data và callback:

```tsx
<UsersTable users={users} onDelete={deleteUser} onToggleStatus={toggleStatus} />
```

Chúng có thể giữ local interaction state không thoát ra ngoài component, ví dụ
confirm dialog đang mở hay không. Chúng không fetch server data và không biết
endpoint path.

## Form

Form sở hữu input control, client-side validation và submit serialization.
Screen sở hữu chuyện xảy ra sau submit: gọi mutation, đóng dialog, reload và
hiển thị toast.

Submit callback nên resolve thành error message để hiển thị, hoặc `null` khi
thành công. Parent dùng `null` để đóng dialog/navigate; form dùng error string
làm field/root error. Không để form gọi endpoint trực tiếp.

## Extraction rule

Extract khi một trong các điều này đúng:

- cùng một JSX block được render nhiều lần;
- một component có hai trách nhiệm rõ rệt, ví dụ toolbar + table + dialog
  orchestration;
- cần nested function chỉ để parent vượt qua size limit;
- một view có thể test hoặc lý giải độc lập.

Không extract wrapper một dòng hoặc tạo một file cho mỗi JSX element. Mục tiêu
là screen có chiều sâu với các view unit có nghĩa, không phải số file nhiều nhất.
