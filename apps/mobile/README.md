# Mobile (Flutter)

The fourth surface: a Flutter client for the same `/api/v1` — sign-in,
notifications and file uploads, using the API's Bearer tokens directly (no
BFF; cookies are a browser concern).

## Run it

```bash
flutter pub get
flutter run            # device/emulator picker
flutter run -d chrome  # optional web build
```

The app defaults to `http://10.0.2.2:3001` (Android emulator → host). For a
physical device pass your LAN IP:

```bash
flutter run --dart-define=API_BASE_URL=http://<lan-ip>:3001
```

Sign in with the seeded admin (`admin@example.local`) or the demo user
(`demo@example.local` after `bun run db:seed:demo`).

## Layout

```
lib/
  api.dart            typed client for /api/v1
  session_store.dart  token storage
  screens/            startup, login, home, files, notifications
test/                 widget tests — `flutter test`
```

CI runs `flutter pub get`, `flutter analyze` and `dart format --set-exit-if-changed`.
