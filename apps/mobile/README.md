# Mobile app

Flutter client for the same `/api/v1` backend: sign-in, profile/security,
paginated notifications and files, uploads and native save-to-device with Bearer tokens.

## Owns / Does not own

- Owns mobile presentation, token storage, direct API transport and refresh
  retry behavior.
- Does not use the Next.js BFF or cookies; those are browser concerns.
- Does not own business rules or authorization; the API does.

## Shape

- `lib/api.dart` is the typed `/api/v1` client.
- `lib/auth_client.dart` owns refresh, session invalidation and HTTP deadlines.
- `lib/session_store.dart` persists only refresh tokens; access tokens stay in memory.
- `lib/file_actions.dart` bounds upload reads and uses the system save dialog.
- `lib/screens/` contains startup, login, workspace tabs, profile and security.
- `lib/workspace_theme.dart` defines the shared light/dark Material 3 theme.
- `test/` contains widget tests.

## Invariants and gotchas

- Android emulator reaches the host through `http://10.0.2.2:3001`.
- Physical devices need `--dart-define=API_BASE_URL=http://<lan-ip>:3001`.
- Concurrent 401s share one refresh before retrying. Terminal refresh rejection
  clears the session and closes protected routes; outages preserve the refresh token.
- Each HTTP attempt has a 20-second deadline. Invalid response data becomes an
  `ApiException` rather than escaping as a cast error.
- Local sign-out invalidates in-flight auth updates and serializes secure-storage
  writes, so a late refresh cannot restore credentials after logout.
- Files and Inbox load additional pages explicitly. Inbox counts come from
  `meta.unread`; the unread filter runs on the server before pagination.
- Upload reads are bounded to 5 MiB by default, including when a provider cannot
  report a file size. Match a custom API limit with `--dart-define=MAX_UPLOAD_BYTES=<bytes>`.
- Wide layouts use a navigation rail; profile/security forms cap their width.
- Store release signing still requires your own Android keystore and Apple provisioning.

## Verification

```bash
flutter pub get
flutter analyze
flutter test
dart format --set-exit-if-changed .
```

Use Flutter 3.44.6 to match CI. Run with `flutter run`.
The live iOS/Android capture test is `integration_test/screenshots_test.dart`;
its driver writes PNGs for docs. Setup and iOS capture commands: `docs/guide/mobile.md`.
For Android, run the same driver with `-d emulator-5554`,
`--dart-define=API_BASE_URL=http://10.0.2.2:3001` and
`--dart-define=SCREENSHOT_PREFIX=mobile-android`. The capture uses bounded state
waits and converts the Android surface before taking screenshots.
