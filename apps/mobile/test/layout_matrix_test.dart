import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:lean_mobile/api.dart';
import 'package:lean_mobile/screens/account_screen.dart';
import 'package:lean_mobile/screens/files_screen.dart';
import 'package:lean_mobile/screens/home_screen.dart';
import 'package:lean_mobile/screens/login_screen.dart';
import 'package:lean_mobile/screens/notifications_screen.dart';
import 'package:lean_mobile/screens/security_screen.dart';
import 'package:lean_mobile/workspace_theme.dart';
import 'fixtures.dart';

ApiClient client() => ApiClient(client: MockClient((request) async {
      final Object data;
      if (request.url.path.endsWith('/files')) {
        data = [
          {
            'id': 'f1',
            'originalName':
                'Workspace planning notes with a longer file name.txt',
            'mimeType': 'text/plain',
            'sizeBytes': 3,
            'createdAt': '2026-01-01T00:00:00Z'
          }
        ];
      } else if (request.url.path.endsWith('/notifications')) {
        data = [
          {
            'id': 'n1',
            'title': 'Your workspace is ready for the next step',
            'body': 'Review your files and account settings.',
            'createdAt': '2026-01-01T00:00:00Z',
            'readAt': null
          }
        ];
      } else {
        data = {
          'displayName': 'Workspace Member',
          'email': 'demo@example.local'
        };
      }
      return http.Response(jsonEncode(apiEnvelope(data)), 200);
    }));

final screens = <String, Widget Function(ApiClient)>{
  'Login': (api) => LoginScreen(api: api),
  'Home': (api) => HomeScreen(
      api: api,
      session: Session(
          accessToken: 'access',
          refreshToken: 'refresh',
          user: {'displayName': 'Workspace Member'})),
  'Files': (api) => FilesScreen(api: api),
  'Inbox': (api) => NotificationsScreen(api: api),
  'Account': (api) => AccountScreen(api: api, onSaved: () {}, onLogout: () {}),
  'Security': (api) => SecurityScreen(api: api),
};

void checkLayout(String name, Widget Function(ApiClient) screen, Size size,
    ({Brightness brightness, double scale}) variant) {
  testWidgets('$name $size ${variant.brightness} text=${variant.scale}',
      (tester) async {
    tester.view.physicalSize = size;
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    final semantics = tester.ensureSemantics();
    try {
      await tester.pumpWidget(MaterialApp(
          theme: WorkspaceTheme.build(variant.brightness),
          home: MediaQuery(
              data: MediaQueryData(
                  size: size, textScaler: TextScaler.linear(variant.scale)),
              child: screen(client()))));
      await tester.pumpAndSettle();
      expect(tester.takeException(), isNull);
      await expectLater(tester, meetsGuideline(androidTapTargetGuideline));
      await expectLater(tester, meetsGuideline(iOSTapTargetGuideline));
      await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      if (name == 'Home' && size.width >= 840) {
        expect(find.byType(NavigationRail), findsOneWidget);
      }
    } finally {
      semantics.dispose();
    }
  });
}

void main() {
  for (final screen in screens.entries) {
    for (final size in [
      const Size(390, 600),
      const Size(844, 390),
      const Size(1024, 768)
    ]) {
      for (final brightness in Brightness.values) {
        for (final scale in [1.0, 2.0]) {
          checkLayout(screen.key, screen.value, size,
              (brightness: brightness, scale: scale));
        }
      }
    }
  }
}
