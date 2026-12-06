# State và effects

## State categories

Dùng state owner nông nhất có thể làm đúng việc:

| State                | Owner                   | Ví dụ                                               |
| -------------------- | ----------------------- | --------------------------------------------------- |
| server state         | data hook               | users, files, jobs, pagination meta                 |
| flow state           | screen                  | search text, selected status, behavior sau submit   |
| local UI state       | view component          | confirm dialog open, menu open, password visibility |
| form state           | form library trong form | field values, validation, dirty/submitting          |
| visual/browser state | UI hook                 | dark mode, media query                              |

Không copy server state vào `useState` trừ khi user thật sự đang edit draft.
Hãy derive value thay vì synchronize chúng.

## Effects

`useEffect` dùng để synchronize với external system, không phải rendering logic
thông thường. Trong frontend này external system chính là network, và
`useApiResource` đã sở hữu synchronization đó.

Không viết một cặp `useEffect` + `fetch` mới trong screen. Đưa behavior vào
resource hook hoặc mở rộng `useApiResource` nếu behavior đó generic.

Effect hợp lệ:

- polling thuộc resource hook;
- abort/reset request khi query input đổi;
- subscribe browser/media event;
- focus input khi dialog mở.

Effect không hợp lệ:

- derive một state value từ state khác;
- format data để render;
- gọi parent callback sau mỗi state change;
- retry business logic vốn thuộc mutation handler.

## Search, filter và pagination

Screen sở hữu user intent (`search`, `status`, `page`). Resource hook sở hữu
chuyển intent đó thành endpoint query. Nếu resource hook đã nhận search/filter
input, không duplicate query construction trong screen.

Debouncing là interaction concern. Đặt nó trong feature hook nhỏ hoặc generic
client hook chỉ khi behavior cần thiết và đo được; không debounce mặc định.

## Polling

Polling thuộc resource hook vì nó gắn với freshness của server state. Hook phải
dừng khi unmount và không để overlapping response ghi stale state. Screen có thể
bật/tắt polling theo tab/state đang nhìn thấy.

## Context

Không tạo React context cho một consumer hoặc cho value đã có sẵn gần đỉnh của
feature. Chỉ thêm context khi nhiều nested consumer cần cùng state và prop
passing thật sự đã trở thành vấn đề.
