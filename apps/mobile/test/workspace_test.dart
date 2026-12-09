import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:lean_mobile/api.dart';
import 'package:lean_mobile/screens/home_screen.dart';
import 'package:lean_mobile/screens/login_screen.dart';
import 'package:lean_mobile/screens/files_screen.dart';
import 'package:lean_mobile/screens/notifications_screen.dart';
import 'package:lean_mobile/workspace_theme.dart';

import 'fixtures.dart';

http.Response response(Object? data, [int status = 200]) =>
    http.Response(jsonEncode(apiEnvelope(data)), status,
        headers: {'content-type': 'application/json'});

Map<String, Object> profile(String name) =>
    {'email': 'demo@example.local', 'displayName': name};
Map<String, Object> session(String name, [String token = 'first']) => {
      'accessToken': 'access-$token',
      'refreshToken': 'refresh-$token',
      'user': profile(name),
    };
Map<String, Object?> notice(String id, bool read) => {
      'id': id,
      'title': 'Update $id',
      'body': 'Details $id',
      'createdAt': '2026-01-01T00:00:00Z',
      'readAt': read ? '2026-01-01T00:00:00Z' : null,
    };

void main() {
  setUp(() => FlutterSecureStorage.setMockInitialValues({}));

  test(
      'password change refreshes an expired access token and adopts the rotated session',
      () async {
    var changes = 0;
    final api = ApiClient(client: MockClient((request) async {
      if (request.url.path.endsWith('/login')) return response(session('Demo'));
      if (request.url.path.endsWith('/refresh')) {
        return response(session('Demo', 'refreshed'));
      }
      changes++;
      expect(jsonDecode(request.body),
          {'currentPassword': 'old-password', 'newPassword': 'new-password'});
      if (changes == 1) return http.Response('{}', 401);
      expect(request.headers['authorization'], 'Bearer access-refreshed');
      return response(session('Demo', 'changed'));
    }));
    await api.login('demo@example.local', 'old-password');
    await api.changePassword('old-password', 'new-password');
    expect(changes, 2);
    expect(api.session?.accessToken, 'access-changed');
    expect(api.session?.refreshToken, 'refresh-changed');
  });

  testWidgets(
      'bottom navigation opens files, inbox and a working profile editor',
      (tester) async {
    var name = 'Demo User';
    final api = ApiClient(client: MockClient((request) async {
      if (request.url.path.endsWith('/login')) return response(session(name));
      if (request.url.path.endsWith('/me')) {
        if (request.method == 'PATCH') {
          name = jsonDecode(request.body)['displayName'] as String;
        }
        return response(profile(name));
      }
      return response([]);
    }));
    final signedIn = await api.login('demo@example.local', 'password1');
    await tester.pumpWidget(MaterialApp(
        theme: WorkspaceTheme.build(Brightness.light),
        home: HomeScreen(api: api, session: signedIn)));
    await tester.pumpAndSettle();
    expect(find.text('Demo User'), findsOneWidget);
    await tester.tap(find.text('Files'));
    await tester.pumpAndSettle();
    expect(find.text('My files'), findsOneWidget);
    await tester.tap(find.text('Inbox'));
    await tester.pumpAndSettle();
    expect(find.text('Your inbox'), findsOneWidget);
    await tester.tap(find.text('Account'));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextFormField), 'Updated User');
    await tester.ensureVisible(find.text('Save changes'));
    await tester.tap(find.text('Save changes'));
    await tester.pumpAndSettle();
    expect(name, 'Updated User');
    expect(api.session?.displayName, name);
    await tester.tap(find.text('Home'));
    await tester.pumpAndSettle();
    expect(find.text('Updated User'), findsOneWidget);
  });

  testWidgets('unread filter and mark all read reflect the API state',
      (tester) async {
    var marked = false;
    final api = ApiClient(client: MockClient((request) async {
      if (request.method == 'POST') {
        expect(request.url.path, '/api/v1/notifications/read-all');
        marked = true;
        return response(null);
      }
      return response([notice('new', marked), notice('old', true)]);
    }));
    await tester.pumpWidget(MaterialApp(home: NotificationsScreen(api: api)));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Unread (1)'));
    await tester.pumpAndSettle();
    expect(find.text('Update old'), findsNothing);
    expect(find.text('Update new'), findsOneWidget);
    await tester.tap(find.byTooltip('Mark all read'));
    await tester.pumpAndSettle();
    expect(marked, true);
    expect(find.text('Unread (0)'), findsOneWidget);
    expect(find.text('You’re all caught up'), findsOneWidget);
  });

  testWidgets('file deletion requires confirmation and refreshes the list',
      (tester) async {
    var deleted = false;
    final api = ApiClient(client: MockClient((request) async {
      if (request.method == 'DELETE') {
        deleted = true;
        return http.Response('', 204);
      }
      return response(deleted
          ? []
          : [
              {
                'id': 'file-1',
                'originalName': 'notes.txt',
                'mimeType': 'text/plain',
                'sizeBytes': 42,
                'createdAt': '2026-01-01T00:00:00Z',
              }
            ]);
    }));
    await tester.pumpWidget(MaterialApp(home: FilesScreen(api: api)));
    await tester.pumpAndSettle();
    await tester.tap(find.text('notes.txt'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Delete file'));
    await tester.pumpAndSettle();
    expect(deleted, false);
    await tester.tap(find.text('Cancel'));
    await tester.pumpAndSettle();
    expect(deleted, false);
    await tester.tap(find.text('notes.txt'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Delete file'));
    await tester.pumpAndSettle();
    await tester.tap(find.widgetWithText(TextButton, 'Delete'));
    await tester.pumpAndSettle();
    expect(deleted, true);
    expect(find.text('No files yet. Tap Upload.'), findsOneWidget);
  });

  testWidgets('small dark sign-in supports large text and local validation',
      (tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    var requests = 0;
    final api = ApiClient(client: MockClient((_) async {
      requests++;
      return response(null);
    }));
    await tester.pumpWidget(MaterialApp(
        theme: WorkspaceTheme.build(Brightness.dark),
        builder: (context, child) => MediaQuery(
            data: MediaQuery.of(context)
                .copyWith(textScaler: const TextScaler.linear(2)),
            child: child ?? const SizedBox()),
        home: LoginScreen(api: api)));
    await tester.pumpAndSettle();
    await tester.ensureVisible(find.widgetWithText(FilledButton, 'Sign in'));
    await tester.tap(find.widgetWithText(FilledButton, 'Sign in'));
    await tester.pumpAndSettle();
    expect(requests, 0);
    expect(find.text('Enter a valid email address'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
