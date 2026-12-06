---
layout: home

hero:
  name: super-template
  text: Starter full-stack sẵn sàng để ship
  tagline: API NestJS, web và admin Next.js, mobile Flutter và worker chạy trên Postgres. Một database, auth thật, image production và test chạy được ngay trên máy.
  actions:
    - theme: brand
      text: Bắt đầu
      link: /vi/guide/getting-started
    - theme: alt
      text: Thêm tính năng
      link: /vi/guide/add-a-feature
    - theme: alt
      text: GitHub
      link: https://github.com/2tsoftwareapp/super-template

features:
  - title: Tài khoản có sẵn
    details: Đăng ký, đăng nhập, refresh token xoay vòng, quên/đặt lại/đổi mật khẩu qua email, trang hồ sơ. Khoá user hoặc đổi mật khẩu sẽ huỷ mọi token đang sống ngay lập tức.
  - title: Bốn bề mặt, một API
    details: Web public, admin console, app Flutter và API NestJS — tất cả gọi chung /api/v1 với cùng envelope lỗi.
  - title: Jobs không cần Redis
    details: Job là các row Postgres được claim bằng SKIP LOCKED. Retry có backoff, thu hồi lock cũ, lỗi vĩnh viễn và shutdown sạch.
  - title: Design system đầy đủ
    details: Toàn bộ kit shadcn/ui (53 primitives) cộng composite dùng chung trong @lean/ui — tokens, dark mode và component catalog có sẵn.
  - title: Hình dáng production
    details: Một Dockerfile với target cho từng bề mặt, compose stack tự migrate và seed, helmet, CORS, log JSON kèm request id và health check biết-trạng-thái-DB.
  - title: Verify ngay trên máy
    details: "Một lệnh chạy lint, types và 60+ test API; Flutter có widget test. Không tốn CI minutes."
---

## Bạn nhận được gì

|                        Web — account                         |                        Admin — users                         |
| :----------------------------------------------------------: | :----------------------------------------------------------: |
| ![Web account page](/screenshots/web-account.png){width=640} | ![Admin users page](/screenshots/admin-users.png){width=640} |
|                      **Admin — files**                       |                       **Admin — jobs**                       |
| ![Admin files page](/screenshots/admin-files.png){width=640} |  ![Admin jobs page](/screenshots/admin-jobs.png){width=640}  |

## Đọc tiếp gì

| Tôi muốn…                                       | Đọc                                         |
| ----------------------------------------------- | ------------------------------------------- |
| chạy trên máy trong mười phút                   | [Khởi động nhanh](./guide/getting-started)  |
| hiểu các mảnh ghép lắp vào nhau thế nào         | [Kiến trúc](./guide/architecture)           |
| build tính năng đầu tiên, từ API tới mọi client | [Thêm một tính năng](./guide/add-a-feature) |
| xem bộ component và token                       | [Design system](./design-system/)           |
| làm việc trên web frontend                      | [Web conventions](./web-conventions/)       |
| biến template thành sản phẩm của mình           | [Biến thành của bạn](./guide/customizing)   |
| đưa lên server                                  | [Triển khai](./guide/deployment)            |
