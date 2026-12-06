# Logic layers

## Decision matrix

| Logic type                                 | Layer đúng                                            |
| ------------------------------------------ | ----------------------------------------------------- |
| route protection và security headers       | `proxy.ts`                                            |
| session cookie và refresh rotation         | `@lean/next-bff` server session helper                |
| same-origin mutation guard                 | BFF route handler                                     |
| business rule và authorization backend     | `apps/api`                                            |
| endpoint path và query-string construction | resource hook trong `@lean/next-bff` hoặc app feature |
| response runtime validation                | zod contract + `useApiResource`                       |
| orchestrate loading/error/empty            | screen/container                                      |
| navigation sau flow thành công             | screen/container                                      |
| success toast và copy theo flow            | screen/container                                      |
| field validation và submit state           | form component                                        |
| row/cell rendering và visual state         | view component                                        |
| design token và primitive behavior         | `@lean/ui`                                            |

Nếu rule bảo vệ data hoặc tiền, backend phải enforce. Frontend logic chỉ cải
thiện usability; nó không bao giờ là authorization boundary.

## Flow điển hình

```text
user clicks
  → view callback
  → screen handler
  → mutation/action hook
  → client transport
  → BFF route
  → backend service
```

Đường ngược lại mang outcome:

```text
backend error envelope
  → BFF response
  → transport result
  → hook hoặc screen error state
  → form/list error UI
```

## Gì nằm trong feature hook

Feature data hook được sở hữu:

- endpoint path;
- pagination và query params;
- polling cadence của resource;
- response validation;
- mutation call của resource;
- typed data, loading, error và reload/mutation function trả về.

Nó không render JSX, không show toast, không navigate và không biết dialog state.

## Gì nằm trong screen

Screen được sở hữu:

- chọn hook và view nào dùng;
- filter/search state và truyền nó vào hook;
- chuyển mutation outcome thành toast/navigation/dialog close;
- quyết định error là full-list error hay inline action error;
- composition order.

Nó không tự build raw query string khi hook đã sở hữu phần đó, và không implement
table row hay form field inline.

## Gì ở lại trong view

View được sở hữu:

- open/closed state của local menu hoặc confirmation dialog;
- input focus và ephemeral interaction state;
- presentational branching như empty, loading skeleton và populated state;
- accessibility attributes.

View không biết data đến từ đâu và không biết mutation được transport thế nào.

## Permission logic

Authorization ở backend là authoritative. Frontend có thể ẩn control mà nó biết
là vô dụng, nhưng vẫn phải xử lý forbidden response vì visibility có thể stale.
Không bao giờ encode role check như lớp bảo vệ duy nhất.
