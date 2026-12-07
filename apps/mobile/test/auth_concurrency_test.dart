import 'dart:async';
import 'dart:convert';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:lean_mobile/api.dart';

http.Response sessionResponse(String suffix) => http.Response(
    jsonEncode({
      'data': {
        'accessToken': 'access-$suffix',
        'refreshToken': 'refresh-$suffix',
        'user': {'email': 'a@example.local', 'displayName': 'A'}
      }
    }),
    200);
http.Response profile() => http.Response(
    jsonEncode({
      'data': {'email': 'a@example.local'}
    }),
    200);

void concurrentRefreshTest() {
  test('concurrent expired requests share one refresh and both succeed',
      () async {
    final started = Completer<void>();
    final release = Completer<void>();
    var refreshes = 0;
    final api = ApiClient(client: MockClient((request) async {
      if (request.url.path.endsWith('/login')) return sessionResponse('old');
      if (request.url.path.endsWith('/refresh')) {
        final index = ++refreshes;
        if (index == 1) started.complete();
        await release.future;
        return index == 1 ? sessionResponse('new') : http.Response('{}', 401);
      }
      return request.headers['authorization'] == 'Bearer access-new'
          ? profile()
          : http.Response('{}', 401);
    }));
    await api.login('a@example.local', 'password1');
    Future<bool> load() =>
        api.me().then((_) => true, onError: (Object _) => false);
    final first = load();
    await started.future;
    final second = load();
    await Future<void>.delayed(Duration.zero);
    release.complete();
    expect(await Future.wait([first, second]), [true, true]);
    expect(refreshes, 1);
  });
}

void logoutRefreshTest() {
  test('a refresh completing after logout cannot restore credentials',
      () async {
    final started = Completer<void>();
    final pending = Completer<http.Response>();
    final api = ApiClient(client: MockClient((request) async {
      if (request.url.path.endsWith('/login')) return sessionResponse('old');
      if (request.url.path.endsWith('/logout')) return http.Response('', 204);
      if (request.url.path.endsWith('/refresh')) {
        started.complete();
        return pending.future;
      }
      return request.headers['authorization'] == 'Bearer access-new'
          ? profile()
          : http.Response('{}', 401);
    }));
    await api.login('a@example.local', 'password1');
    final result = api.me().then((_) => true, onError: (Object _) => false);
    await started.future;
    await api.logout();
    pending.complete(sessionResponse('new'));
    expect(await result, false);
    expect(api.session, isNull);
    expect(
        await const FlutterSecureStorage().read(key: 'refresh_token'), isNull);
  });
}

void failureTests() {
  test('rejected runtime refresh clears local credentials', () async {
    final api = ApiClient(
        client: MockClient((request) async =>
            request.url.path.endsWith('/login')
                ? sessionResponse('old')
                : http.Response('{}', 401)));
    await api.login('a@example.local', 'password1');
    await expectLater(api.me(), throwsA(isA<ApiException>()));
    expect(api.session, isNull);
    expect(
        await const FlutterSecureStorage().read(key: 'refresh_token'), isNull);
  });
  test('invalid successful JSON is reported as an API failure', () async {
    final api = ApiClient(
        client:
            MockClient((_) async => http.Response('<html>proxy</html>', 200)));
    await expectLater(api.files(), throwsA(isA<ApiException>()));
  });
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  setUp(() => FlutterSecureStorage.setMockInitialValues({}));
  concurrentRefreshTest();
  logoutRefreshTest();
  failureTests();
}
