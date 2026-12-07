---
layout: home

hero:
  name: Super Template
  text: Web, admin và mobile. Chung một backend.
  tagline: Nền tảng NestJS và PostgreSQL, ứng dụng web/admin Next.js, mobile Flutter và worker xử lý nền. Xem giao diện thực tế, sau đó bắt đầu với hướng dẫn cài đặt và kiến trúc.
  actions:
    - theme: brand
      text: Bắt đầu
      link: /vi/guide/getting-started
    - theme: alt
      text: Xem kiến trúc
      link: /vi/guide/architecture
    - theme: alt
      text: GitHub
      link: https://github.com/2tsoftwareapp/super-template

features:
  - title: Tài khoản và phiên đăng nhập
    details: Đăng ký, đăng nhập, refresh token xoay vòng, khôi phục mật khẩu và quản lý hồ sơ. Web/admin dùng httpOnly cookie qua Next.js BFF.
  - title: Trang quản trị
    details: Quản lý người dùng, kiểm tra tệp tải lên, đọc thông báo và theo dõi hoặc retry job. Thư viện component dùng chung hỗ trợ giao diện sáng/tối.
  - title: Worker PostgreSQL
    details: Queue lưu bền vững, claim bằng SKIP LOCKED, retry có giới hạn, thu hồi claim hết hạn và chỉ ghi kết quả khi claim còn hiệu lực.
  - title: Ứng dụng Flutter
    details: Project Android/iOS có lưu refresh token an toàn, khôi phục phiên đăng nhập, thông báo và tải tệp lên cùng API.
  - title: Quy ước database
    details: Prefix master/transaction theo vòng đời dữ liệu, migration Drizzle và test kiểm tra dữ liệu cùng index được giữ nguyên khi đổi tên bảng.
  - title: Phát triển và triển khai
    details: Compose cho môi trường local, Docker build target, health check, lint, typecheck, test API, browser UAT và test Flutter.
---

## Giao diện sản phẩm

Web và admin dùng chung thư viện component, nhưng quản lý phiên trình duyệt riêng.
Flutter kết nối trực tiếp tới API bằng bearer token.

|                                       Quản trị                                       |                             Web                             |
| :----------------------------------------------------------------------------------: | :---------------------------------------------------------: |
| ![Dashboard quản trị với số liệu tài khoản và job](/screenshots/admin-dashboard.png) |         ![Trang chủ web](/screenshots/web-home.png)         |
|                 ![Quản lý người dùng](/screenshots/admin-users.png)                  | ![Quản lý tài khoản trên web](/screenshots/web-account.png) |

### Giao diện mobile

Ảnh chụp ứng dụng Flutter trên iOS simulator, gọi API local bằng tài khoản demo
đã seed. Màn hình tệp đang ở trạng thái ban đầu, có thao tác tải lên.

<div class="mobile-gallery">
  <figure><img src="/screenshots/mobile-login.png" alt="Form đăng nhập Flutter" loading="lazy" /><figcaption>Đăng nhập</figcaption></figure>
  <figure><img src="/screenshots/mobile-home.png" alt="Trang tài khoản Flutter" loading="lazy" /><figcaption>Tài khoản</figcaption></figure>
  <figure><img src="/screenshots/mobile-notifications.png" alt="Thông báo chào mừng trên Flutter" loading="lazy" /><figcaption>Thông báo</figcaption></figure>
  <figure><img src="/screenshots/mobile-files.png" alt="Tài liệu đã upload và nút tải lên trên Flutter" loading="lazy" /><figcaption>Tệp</figcaption></figure>
</div>

Xem [Mobile](./guide/mobile) để cài đặt, tìm hiểu các luồng và chạy lại lệnh chụp ảnh.

## Video demo

Video dựng bằng Remotion từ ảnh giao diện sản phẩm, với chuyển động theo từng
frame. Đây là bản giới thiệu đã biên tập, không phải bản quay thao tác liên tục.

<video controls playsinline preload="none" poster="/demo-poster.jpg" aria-label="Video giới thiệu Super Template" style="width:100%;border-radius:12px">
  <source src="/demo.mp4" type="video/mp4" />
  Trình duyệt không hỗ trợ video nhúng. <a href="/super-template/demo.mp4">Tải MP4.</a>
</video>

Dùng `bun run video:studio` để chỉnh các cảnh trong `scripts/demo/` và
`bun run video:render` để xuất lại video. Kiểm tra
[điều khoản Remotion](https://www.remotion.dev/docs/license) theo quy mô tổ chức trước khi sử dụng.

## Tra cứu tài liệu

| Công việc                            | Hướng dẫn                                  |
| ------------------------------------ | ------------------------------------------ |
| Cài dependency và chạy hệ thống      | [Khởi động](./guide/getting-started)       |
| Hiểu request flow và mô hình dữ liệu | [Kiến trúc](./guide/architecture)          |
| Thêm tính năng từ backend tới client | [Thêm tính năng](./guide/add-a-feature)    |
| Dùng component và token dùng chung   | [Web conventions](./web-conventions/)      |
| Đổi nhận diện và cấu hình ứng dụng   | [Tùy chỉnh](./guide/customizing)           |
| Chạy kiểm tra và acceptance test     | [Kiểm thử](./guide/testing)                |
| Triển khai hoặc nâng cấp hệ thống    | [Triển khai](./guide/deployment)           |
| Xử lý lỗi môi trường local           | [Khắc phục sự cố](./guide/troubleshooting) |

Tài liệu này mô tả nhánh `main`, starter dùng một database. Các tính năng của
biến thể enterprise trên nhánh `max` không mặc nhiên có trong nhánh này.
