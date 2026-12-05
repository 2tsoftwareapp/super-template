# Mobile

`apps/mobile` là app Flutter với project Android và iOS. Nó nói chuyện trực
tiếp với API bằng bearer token.

## Chạy nó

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

| Màn hình      | File                                    | Làm gì                                                |
| ------------- | --------------------------------------- | ----------------------------------------------------- |
| Startup       | `lib/screens/startup_screen.dart`       | khôi phục session đã lưu, rồi route                   |
| Login         | `lib/screens/login_screen.dart`         | email + password                                      |
| Home          | `lib/screens/home_screen.dart`          | hồ sơ, link tới notifications và files, đăng xuất     |
| Notifications | `lib/screens/notifications_screen.dart` | list, chạm để đánh dấu đọc, kéo để refresh            |
| My files      | `lib/screens/files_screen.dart`         | chọn và upload (PNG, JPEG, WebP, PDF, TXT, CSV), list |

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

## Check

```bash
dart format --output=none --set-exit-if-changed .
flutter analyze
flutter test
```
