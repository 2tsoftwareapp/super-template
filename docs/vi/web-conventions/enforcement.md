# Enforcement

## Rule đã được enforce bằng máy

Repository hiện enforce các điều này bằng lint, typecheck hoặc test:

- no `any` và no non-null assertion;
- giới hạn size/complexity của file và function;
- cấm root `@lean/ui` barrel import trong app code;
- cấm import `@lean/next-bff` bên trong `@lean/ui`;
- cấm raw transport/resource import trong form, table, page hoặc screen module;
- cấm import catch-all `@/utils` hoặc `@/helpers`;
- cấm raw `process.env` hoặc raw `fetch` trong React module và browser feature module;
- generated `packages/ui/src/ui` được loại khỏi lint rule của code viết tay;
- cấm TypeScript `enum` và comment TODO/FIXME/HACK;
- React hooks rule;
- API e2e và browser UAT trong verification.

Không ghi một rule là “enforced” trừ khi check thật sự fail khi rule đó bị phá.

## Rule enforce bằng review cho tới khi có tooling

- shared data hook nằm ở `@lean/next-bff`;
- component prop type derive từ API contract thay vì duplicate;
- callback name theo style `onPageChange`/`onSearchChange`;
- table định nghĩa mobile behavior explicit;
- thin-route duplication giữa web và admin là cố ý và có giới hạn.

Khi một review rule bị lặp lại nhiều lần, ưu tiên thêm ESLint rule hoặc codemod
nhỏ thay vì dựa vào trí nhớ.

## Review checklist

Một frontend change chưa ready nếu bất kỳ điều nào đúng:

- browser component gọi backend trực tiếp;
- route handler chứa business logic;
- component trong `@lean/ui` biết endpoint path;
- mutation swallow failure hoặc làm loading bị kẹt;
- API response shape bị hand-asserted mà không có contract;
- page import root `@lean/ui` barrel;
- component mới chỉ một app dùng nhưng bị promote lên shared package;
- user-visible flow thay đổi mà UAT không được cập nhật;
- interactive page tự implement view/mutation thay vì delegate xuống
  screen/feature unit;
- data hook render JSX, navigate hoặc show toast;
- view fetch server data hoặc biết endpoint path;
- expected mutation failure bị throw, swallow hoặc không được đặt vào error UI
  nào nhìn thấy được;
- một catch-all `utils`/`helpers` xuất hiện thay vì concept-owned utility;
- raw environment access lọt vào screen, form hoặc table;
- helper bị promote global trước khi có consumer thật thứ hai;
- filter sentinel như `""` bị trộn vào domain enum list;
- comment kể lại code thay vì giải thích why/invariant;
- screen render `<main>` khi group layout hoặc shell đã sở hữu nó;
- chrome bị hide/show bằng pathname conditional thay vì nested layout;
- client component đọc `useSearchParams()` khi server page có thể normalize và
  truyền value đó;
- route error boundary swallow error object thay vì report nó.

## Thứ tự migration

Áp dụng chuẩn này theo bước nhỏ, verify được:

1. Cập nhật docs và example để code mới copy target pattern.
2. Fix inconsistency nhỏ như local utility import.
3. Move transport-aware hook ra khỏi `@lean/ui`.
4. Derive response type bị duplicate từ zod contract.
5. Normalize callback name mơ hồ.
6. Thêm lint enforcement ở rule nào mechanical.
7. Chạy `bun run check`, `bun run build`, `bun run format:check` và
   `bun run uat` sau mỗi behavioral step.

Không trộn architecture migration với visual redesign.
