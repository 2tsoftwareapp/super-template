# Mobile

`apps/mobile` là app Flutter với project Android và iOS. Nó nói chuyện trực
tiếp với API bằng bearer token.

## Giao diện hiện tại

Ảnh chụp Flutter trên iOS simulator, gọi API local với tài khoản demo đã seed.
Màn hình tệp hiển thị tài liệu đã upload qua API; nút tải lên nổi ở góc dưới bên phải.

Bốn tab dưới cùng là Home, Files, Inbox và Account. Home tổng hợp các tệp gần đây
và thông báo chưa đọc. Files hỗ trợ tìm kiếm, upload và xóa có xác nhận; Inbox có
bộ lọc chưa đọc, chi tiết thông báo và đánh dấu tất cả đã đọc. Account lưu tên hiển
thị và mở luồng đổi mật khẩu. Theme sáng/tối theo cài đặt thiết bị.

<img src="/screenshots/mobile-account.png" alt="Chỉnh sửa hồ sơ và cài đặt bảo mật trên mobile" width="280" loading="lazy" />

<div class="mobile-gallery">
  <figure><img src="/screenshots/mobile-login.png" alt="Đăng nhập Flutter" loading="lazy" /><figcaption>Đăng nhập</figcaption></figure>
  <figure><img src="/screenshots/mobile-home.png" alt="Tài khoản Flutter" loading="lazy" /><figcaption>Tài khoản</figcaption></figure>
  <figure><img src="/screenshots/mobile-notifications.png" alt="Thông báo Flutter" loading="lazy" /><figcaption>Thông báo</figcaption></figure>
  <figure><img src="/screenshots/mobile-files.png" alt="Tệp và nút tải lên trên Flutter" loading="lazy" /><figcaption>Tệp</figcaption></figure>
</div>

## Chạy ứng dụng

Dùng Flutter **3.44.6**, cùng bản pin trong CI. Khi nâng SDK, cập nhật lockfile
cùng lúc và chạy lại format, analyze, test trước khi thay bản pin.

```bash
cd apps/mobile
flutter pub get
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3001   # Android emulator
flutter run --dart-define=API_BASE_URL=http://localhost:3001  # iOS simulator
flutter run --dart-define=API_BASE_URL=http://192.168.1.20:3001  # máy thật cùng Wi-Fi
```

`API_BASE_URL` là origin API không kèm `/api/v1`. Android emulator tới máy
tính của bạn qua `10.0.2.2`; máy thật cần địa chỉ LAN của máy tính và API
listen trên đó.

## Màn hình

| Màn hình      | File                                    | Làm gì                                                        |
| ------------- | --------------------------------------- | ------------------------------------------------------------- |
| Startup       | `lib/screens/startup_screen.dart`       | khôi phục session đã lưu, rồi route                           |
| Login         | `lib/screens/login_screen.dart`         | đăng nhập, validation và yêu cầu đặt lại mật khẩu             |
| Shell         | `lib/screens/home_screen.dart`          | navigation dưới cùng và đăng xuất có xác nhận                 |
| Home          | `lib/screens/overview_screen.dart`      | hồ sơ, tệp gần đây và thông báo chưa đọc                      |
| Notifications | `lib/screens/notifications_screen.dart` | lọc chưa đọc, xem chi tiết, đánh dấu đã đọc/tất cả và refresh |
| My files      | `lib/screens/files_screen.dart`         | tìm trong tệp đã tải, upload, metadata và xóa có xác nhận     |
| Account       | `lib/screens/account_screen.dart`       | xem email và chỉnh tên hiển thị                               |
| Security      | `lib/screens/security_screen.dart`      | đổi mật khẩu và nhận session mới                              |

Mọi HTTP nằm trong `lib/api.dart` (`ApiClient`); model JSON trong
`lib/models.dart`.

## Xử lý session

- `lib/session_store.dart` giữ refresh token trong `flutter_secure_storage`
  (Keychain trên iOS, shared preferences mã hoá trên Android).
- Khi mở app, `StartupScreen` khôi phục session bằng một refresh. Nếu API
  unreachable thì token đã lưu được giữ; nó chỉ bị xoá khi API từ chối nó.
- `ApiClient` refresh một lần sau 401 rồi retry request.
- Logout xoá state local trước, kể cả khi call network fail.

## Thêm một API call

```dart
// lib/api.dart, bên trong ApiClient
Future<List<Note>> notes() async {
  final body = await _expect(
      () => _client.get(_uri('/notes'), headers: _auth()),
      'Could not load notes');

  return (body['data'] as List<dynamic>)
      .map((item) => Note.fromJson(item as Map<String, dynamic>))
      .toList();
}
```

`_expect` lo refresh-and-retry và biến error envelope của API thành
`ApiException` với message từ server. Test nó bằng `MockClient` như trong
`test/api_test.dart`.

## HTTP cleartext

Build debug và profile cho phép HTTP thuần (Android:
`android:usesCleartextTraffic` trong `src/debug/AndroidManifest.xml`). Build
release mong `API_BASE_URL` là HTTPS.

## Build release

Trước release đầu, cho app identity riêng (xem
[Biến thành của bạn](./customizing)): `applicationId` Android
`app.twotsoftware.lean_mobile`, bundle id iOS `app.twotsoftware.leanMobile`,
và tên hiển thị. Set version trong `pubspec.yaml` (`version: 1.2.0+12`; số
sau `+` là build number).

### Android

Build type release được ký bằng debug key để `flutter run --release` chạy được
ngay. Thay nó trước khi publish:

1. Tạo upload key:
   `keytool -genkey -v -keystore ~/upload-keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload`
2. Tạo `android/key.properties` (không bao giờ commit) với `storePassword`,
   `keyPassword`, `keyAlias` và `storeFile`.
3. Trong `android/app/build.gradle.kts`, load `key.properties` vào block
   `signingConfigs.create("release")` và dùng trong `buildTypes.release`.
   [Hướng dẫn deploy Android](https://docs.flutter.dev/deployment/android)
   của Flutter có snippet chính xác.
4. Build: `flutter build appbundle --release --dart-define=API_BASE_URL=https://api.example.com`

### iOS

1. Mở `ios/Runner.xcworkspace` trong Xcode, chọn target Runner, set team và
   bundle identifier dưới **Signing & Capabilities**.
2. Build: `flutter build ipa --release --dart-define=API_BASE_URL=https://api.example.com`
3. Upload `build/ios/ipa/*.ipa` bằng Organizer của Xcode hoặc Transporter.

Build iOS cần macOS có Xcode.
[Hướng dẫn deploy iOS](https://docs.flutter.dev/deployment/ios) của Flutter
cover App Store Connect.

## Chụp lại ảnh demo

Chạy API và `bun run db:seed:demo` từ root repo. Trong `apps/mobile`, lấy ID iOS
simulator từ `flutter devices`, rồi chạy:

```bash
flutter drive --driver=test_driver/screenshots.dart \
  --target=integration_test/screenshots_test.dart -d <simulator-id> \
  --dart-define=API_BASE_URL=http://localhost:3001
```

Integration test đăng xuất phiên local nếu có, chụp màn đăng nhập, sau đó đăng
nhập bằng `demo@example.local` / `DemoUser123!`, mở tài khoản, thông báo và tệp.
Năm PNG được ghi vào `docs/public/screenshots/`, bao gồm màn Account. Nếu chưa có tài liệu mẫu,
test upload `workspace-notes.txt` qua API để chụp dữ liệu thật.
Chỉ dùng môi trường demo local:
test tạo session thật và để tài khoản ở trạng thái đăng nhập. Không dùng tài khoản
cá nhân để chụp tài liệu. Đây là ảnh iOS, không thay cho kiểm chứng Android.
Test dùng `integration_test` có sẵn trong Flutter SDK, không cần công cụ điều
khiển desktop bên ngoài.

## Kiểm tra

```bash
dart format --output=none --set-exit-if-changed .
flutter analyze
flutter test
```
