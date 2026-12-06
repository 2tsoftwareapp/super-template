# Error handling

## Error path

```text
apps/api AppError
  → { error: { code, message } }
  → BFF response
  → browser transport result
  → resource hook hoặc mutation outcome
  → screen/form error state
  → user-visible error UI
```

Mỗi layer hoặc giữ nguyên meaning, hoặc thêm context mà layer đó sở hữu. Không
layer nào được silently drop error.

## Trách nhiệm từng layer

### Backend API

Backend validate business rule và trả `code` machine-readable cùng `message`
an toàn cho người đọc. Nó không leak secret, stack trace hay chi tiết database.

### BFF route

BFF forward status và body. Nó xử lý session refresh và origin rejection, nhưng
không rewrite domain error trừ khi chính transport failed.

### Browser transport

Transport helper phân biệt:

- HTTP error response có error envelope;
- network failure hoặc response không đọc được/non-JSON;
- successful response.

Transport không quyết định toast text, retry policy hay navigation.

### Resource hook

Query hook chuyển failed load thành `error` và reset `loading`. Nó không render
error. Nó expose `reload` để screen có thể cho phép retry.

### Mutation/action hook hoặc screen

Expected HTTP failure được trả về như outcome hoặc error string; chúng không bị
throw như unexpected exception. Caller phải xử lý outcome. Unexpected exception
có thể propagate tới error boundary, nhưng không được catch rồi bỏ qua.

### Route error boundary

Render-error boundary là owner cuối cùng của unexpected render failure. Nó phải
report error qua reporting path hiện tại của app (console trong template này cho
tới khi có monitoring), offer `reset()`, và chỉ show chi tiết an toàn như error
digest. Nó không render raw exception message.

### Screen và form

Screen quyết định error thuộc đâu:

- initial list load failure → `ErrorRetry` hoặc list-level error;
- mutation fail trong khi data vẫn usable → inline/list action error;
- field validation failure → field message;
- forbidden hoặc expired session → route/session behavior, không chỉ toast.

Form sở hữu field-level error. Screen sở hữu flow-level failure copy.

## Error categories

| Category               | Frontend response                             |
| ---------------------- | --------------------------------------------- |
| validation/input error | show gần field hoặc submit action             |
| unauthenticated        | để session/proxy redirect hoặc clear session  |
| forbidden              | show permission error explicit                |
| not found              | empty/not-found state của resource đó         |
| conflict               | giải thích conflicting action gần form/action |
| rate limited           | báo user retry sau; không spin vô hạn         |
| network hoặc 5xx       | retryable error UI                            |

Các category này hướng dẫn UX. Không invent một error-envelope format song song
ở frontend.

## Display copy

Ưu tiên backend message khi nó an toàn và đủ cụ thể. Dùng error code để chọn
frontend copy khi flow cần wording rõ hơn. Luôn có generic fallback cho failure
không biết.

Không display raw `Error.message` của unknown exception cho user. Log hoặc
propagate theo monitoring setup của app, không kèm token, password hay personal
data.

## Test bắt buộc

Mọi mutation flow cần ít nhất một failure-path test hoặc UAT assertion. Một list
có thể load fail cần retryable error path. Silent retry loop và loading bị kẹt
vĩnh viễn đều tính là bug.
