# Mobile app

Flutter client for the same `/api/v1` backend: sign-in, notifications and file
uploads with Bearer tokens.

## Owns / Does not own

- Owns mobile presentation, token storage, direct API transport and refresh
  retry behavior.
- Does not use the Next.js BFF or cookies; those are browser concerns.
- Does not own business rules or authorization; the API does.

## Shape

- `lib/api.dart` is the typed `/api/v1` client.
- `lib/session_store.dart` persists tokens.
- `lib/screens/` contains startup, login, workspace tabs, profile and security.
- `lib/workspace_theme.dart` defines the shared light/dark Material 3 theme.
- `test/` contains widget tests.

## Invariants and gotchas

- Android emulator reaches the host through `http://10.0.2.2:3001`.
- Physical devices need `--dart-define=API_BASE_URL=http://<lan-ip>:3001`.
- On 401 the client refreshes once and retries; network outages keep the
  refresh token.
- Local sign-out clears state even when the server cannot be reached.

## Verification

```bash
flutter pub get
flutter analyze
flutter test
dart format --set-exit-if-changed .
```

Use Flutter 3.44.6 to match CI. Run with `flutter run`.
The live iOS capture test is `integration_test/screenshots_test.dart`; its driver
writes PNGs for docs. Setup and capture commands: `docs/guide/mobile.md`.
