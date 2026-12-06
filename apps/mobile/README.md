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
- `lib/screens/` contains startup, login, home, files and notifications.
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

Run with `flutter run`; sign in as the seeded admin or demo user.
