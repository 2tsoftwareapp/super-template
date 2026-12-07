# Mobile

`apps/mobile` is a Flutter app with Android and iOS projects. It talks to the
API directly with bearer tokens.

## Preview

These captures show the current Flutter client on the iOS simulator, connected
to the local API with the seeded demo account. Files shows a document uploaded
through the API; upload is available from the floating action button.

The four bottom tabs are Home, Files, Inbox and Account. Home summarizes recent
files and unread updates. Files supports search, upload and confirmed deletion;
Inbox supports unread filtering, details and marking all read. Account saves the
display name and opens the password-change flow. Both light and dark themes
follow the device setting.

<img src="/screenshots/mobile-account.png" alt="Mobile account profile editor and security settings" width="280" loading="lazy" />

<div class="mobile-gallery">
  <figure><img src="/screenshots/mobile-login.png" alt="Flutter sign-in" loading="lazy" /><figcaption>Sign in</figcaption></figure>
  <figure><img src="/screenshots/mobile-home.png" alt="Flutter account home" loading="lazy" /><figcaption>Home</figcaption></figure>
  <figure><img src="/screenshots/mobile-notifications.png" alt="Flutter notifications" loading="lazy" /><figcaption>Notifications</figcaption></figure>
  <figure><img src="/screenshots/mobile-files.png" alt="Flutter files and upload" loading="lazy" /><figcaption>Files</figcaption></figure>
</div>

## Run it

Use Flutter **3.44.6**, the version pinned in CI. Upgrade the SDK and dependency
lockfile together, then rerun formatting, analysis and tests before changing the pin.

```bash
cd apps/mobile
flutter pub get
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3001   # Android emulator
flutter run --dart-define=API_BASE_URL=http://localhost:3001  # iOS simulator
flutter run --dart-define=API_BASE_URL=http://192.168.1.20:3001  # device on your Wi-Fi
```

`API_BASE_URL` is the API origin without `/api/v1`. The Android emulator
reaches your computer at `10.0.2.2`; a physical device needs your computer's
LAN address and the API listening on it.

## Screens

| Screen        | File                                    | Does                                                         |
| ------------- | --------------------------------------- | ------------------------------------------------------------ |
| Startup       | `lib/screens/startup_screen.dart`       | restores the stored session, then routes                     |
| Login         | `lib/screens/login_screen.dart`         | sign in, validation and password reset request               |
| Shell         | `lib/screens/home_screen.dart`          | bottom navigation and confirmed sign-out                     |
| Home          | `lib/screens/overview_screen.dart`      | profile, recent files and unread updates                     |
| Notifications | `lib/screens/notifications_screen.dart` | unread filter, full details, mark read/all read and refresh  |
| My files      | `lib/screens/files_screen.dart`         | search loaded files, upload, metadata and confirmed deletion |
| Account       | `lib/screens/account_screen.dart`       | view email and edit display name                             |
| Security      | `lib/screens/security_screen.dart`      | change password and adopt the rotated session                |

All HTTP lives in `lib/api.dart` (`ApiClient`); JSON models in `lib/models.dart`.

## Session handling

- `lib/session_store.dart` keeps the refresh token in `flutter_secure_storage`
  (Keychain on iOS, encrypted shared preferences on Android).
- On launch, `StartupScreen` restores the session with a refresh. If the API is
  unreachable the stored token is kept; it is cleared only when the API rejects it.
- `ApiClient` refreshes once after a 401 and retries the request.
- Logout clears local state first, even when the network call fails.

## Add an API call

```dart
// lib/api.dart, inside ApiClient
Future<List<Note>> notes() async {
  final body = await _expect(
      () => _client.get(_uri('/notes'), headers: _auth()),
      'Could not load notes');

  return (body['data'] as List<dynamic>)
      .map((item) => Note.fromJson(item as Map<String, dynamic>))
      .toList();
}
```

`_expect` handles the refresh-and-retry and turns the API error envelope into
an `ApiException` with the server's message. Test it with `MockClient` as in
`test/api_test.dart`.

## Cleartext HTTP

Debug and profile builds allow plain HTTP (Android:
`android:usesCleartextTraffic` in `src/debug/AndroidManifest.xml`). Release
builds expect an HTTPS `API_BASE_URL`.

## Release builds

Before the first release, give the app your own identity (see
[Make it yours](./customizing)): Android `applicationId`
`app.twotsoftware.lean_mobile`, iOS bundle id `app.twotsoftware.leanMobile`,
and the display name. Set the version in `pubspec.yaml` (`version: 1.2.0+12`;
the number after `+` is the build number).

### Android

The release build type is signed with the debug key so `flutter run --release`
works out of the box. Replace it before publishing:

1. Create an upload key:
   `keytool -genkey -v -keystore ~/upload-keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload`
2. Create `android/key.properties` (never commit it) with `storePassword`,
   `keyPassword`, `keyAlias` and `storeFile`.
3. In `android/app/build.gradle.kts`, load `key.properties` into a
   `signingConfigs.create("release")` block and use it in `buildTypes.release`.
   Flutter's [Android deployment guide](https://docs.flutter.dev/deployment/android)
   has the exact snippet.
4. Build: `flutter build appbundle --release --dart-define=API_BASE_URL=https://api.example.com`

### iOS

1. Open `ios/Runner.xcworkspace` in Xcode, select the Runner target, and set
   your team and bundle identifier under **Signing & Capabilities**.
2. Build: `flutter build ipa --release --dart-define=API_BASE_URL=https://api.example.com`
3. Upload `build/ios/ipa/*.ipa` with Xcode's Organizer or Transporter.

iOS builds need macOS with Xcode. Flutter's
[iOS deployment guide](https://docs.flutter.dev/deployment/ios) covers App Store Connect.

## Recapture screenshots

Start the API and run `bun run db:seed:demo` at the repository root. Then, from
`apps/mobile`, choose an iOS simulator ID from `flutter devices`:

```bash
flutter drive --driver=test_driver/screenshots.dart \
  --target=integration_test/screenshots_test.dart -d <simulator-id> \
  --dart-define=API_BASE_URL=http://localhost:3001
```

The integration test signs out an existing local session, captures sign-in,
then signs in as `demo@example.local` / `DemoUser123!` and opens home,
notifications, files and account. It writes five PNGs to `docs/public/screenshots/`.
If the sample document is absent, it uploads `workspace-notes.txt` through the API
so the capture shows a real uploaded document.
Use only a local demo environment. It creates a real session and leaves it
signed in; do not use a personal account for documentation captures.
These are iOS captures, not Android verification. The test uses Flutter's SDK
`integration_test` package; no external desktop automation tool is required.

## Checks

```bash
dart format --output=none --set-exit-if-changed .
flutter analyze
flutter test
```
