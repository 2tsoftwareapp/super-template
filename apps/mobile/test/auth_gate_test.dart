import 'dart:async';
import 'dart:convert';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:lean_mobile/api.dart';
import 'package:lean_mobile/main.dart';

import 'fixtures.dart';

http.Response envelope(Object? data) =>
    http.Response(jsonEncode(apiEnvelope(data)), 200);
http.Response signedIn() => envelope({
      'accessToken': 'access',
      'refreshToken': 'refresh',
      'user': {'email': 'a@example.local', 'displayName': 'A'}
    });

void expiryTest() {
  testWidgets('expired session leaves protected routes and presents sign-in',
      (tester) async {
    FlutterSecureStorage.setMockInitialValues({'refresh_token': 'stored'});
    var expired = false;
    final api = ApiClient(client: MockClient((request) async {
      if (expired) return http.Response('{}', 401);
      if (request.url.path.endsWith('/refresh')) return signedIn();
      if (request.url.path.endsWith('/me')) {
        return envelope({'email': 'a@example.local', 'displayName': 'A'});
      }
      return envelope([]);
    }));
    await tester.pumpWidget(LeanApp(api: api));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Account'));
    await tester.pumpAndSettle();
    await tester.ensureVisible(find.text('Password & security'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Password & security').hitTestable());
    await tester.pumpAndSettle();
    expect(find.text('Current password'), findsOneWidget);
    expired = true;
    await expectLater(api.me(), throwsA(isA<ApiException>()));
    await tester.pumpAndSettle();
    expect(find.text('Sign in'), findsOneWidget);
    expect(find.text('Current password'), findsNothing);
    expect(api.session, isNull);
  });
}

void timeoutTests() {
  test('a stalled request has a bounded timeout', () async {
    FlutterSecureStorage.setMockInitialValues({});
    final pending = Completer<http.Response>();
    final api = ApiClient(
        client: MockClient((_) => pending.future),
        requestTimeout: const Duration(milliseconds: 20));
    await expectLater(
        api.me(),
        throwsA(isA<ApiException>()
            .having((error) => error.code, 'code', 'timeout')));
    pending.complete(envelope({}));
  });
  test('timing out a restore preserves the stored refresh token', () async {
    FlutterSecureStorage.setMockInitialValues({'refresh_token': 'stored'});
    final pending = Completer<http.Response>();
    final api = ApiClient(
        client: MockClient((_) => pending.future),
        requestTimeout: const Duration(milliseconds: 20));
    await expectLater(api.restore(), throwsA(isA<ApiException>()));
    expect(await const FlutterSecureStorage().read(key: 'refresh_token'),
        'stored');
    pending.complete(signedIn());
    await Future<void>.delayed(Duration.zero);
    expect(api.session, isNull);
  });
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  expiryTest();
  timeoutTests();
}
