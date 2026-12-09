import 'dart:convert';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:lean_mobile/api.dart';
import 'package:lean_mobile/file_actions.dart';
import 'package:lean_mobile/screens/files_screen.dart';
import 'package:lean_mobile/screens/notifications_screen.dart';

http.Response json(Object data) => http.Response(jsonEncode(data), 200);
Map<String, Object> file(String name) => {
      'id': name,
      'originalName': name,
      'mimeType': 'text/plain',
      'sizeBytes': 3,
      'createdAt': '2026-01-01T00:00:00Z'
    };

void paginationTest() {
  testWidgets('load more reaches files beyond the first fifty records',
      (tester) async {
    final requested = <int>[];
    final api = ApiClient(client: MockClient((request) async {
      final page = int.parse(request.url.queryParameters['page'] ?? '1');
      requested.add(page);
      return json({
        'data': [
          for (var i = (page - 1) * 20; i < page * 20; i++) file('notes$i.txt')
        ],
        'meta': {'page': page, 'total': 60, 'totalPages': 3}
      });
    }));
    await tester.pumpWidget(MaterialApp(home: FilesScreen(api: api)));
    await tester.pumpAndSettle();
    for (var i = 0; i < 2; i++) {
      await tester.scrollUntilVisible(find.text('Load more'), 500,
          scrollable: find.byType(Scrollable).first);
      await tester.tap(find.text('Load more'));
      await tester.pumpAndSettle();
    }
    await tester.scrollUntilVisible(find.text('60 of 60 files loaded'), 500,
        scrollable: find.byType(Scrollable).first);
    expect(find.text('notes59.txt'), findsOneWidget);
    expect(requested, [1, 2, 3]);
    expect(find.text('Load more'), findsNothing);
  });
}

void unreadTest() {
  testWidgets(
      'unread metadata and the server filter include older unread items',
      (tester) async {
    final api = ApiClient(client: MockClient((request) async {
      final unreadOnly = request.url.queryParameters['status'] == 'unread';
      return json({
        'data': [
          {
            'id': 'n1',
            'title': unreadOnly ? 'Older unread' : 'Read update',
            'body': 'Details',
            'createdAt': '2026-01-01T00:00:00Z',
            'readAt': unreadOnly ? null : '2026-01-02T00:00:00Z'
          }
        ],
        'meta': {
          'page': 1,
          'total': unreadOnly ? 1 : 51,
          'totalPages': unreadOnly ? 1 : 3,
          'unread': 1
        }
      });
    }));
    await tester.pumpWidget(MaterialApp(home: NotificationsScreen(api: api)));
    await tester.pumpAndSettle();
    expect(find.text('Unread (1)'), findsOneWidget);
    expect(
        tester
            .widget<IconButton>(find.byWidgetPredicate((widget) =>
                widget is IconButton && widget.tooltip == 'Mark all read'))
            .onPressed,
        isNotNull);
    await tester.tap(find.text('Unread (1)'));
    await tester.pumpAndSettle();
    expect(find.text('Older unread'), findsOneWidget);
    final semantics = tester.ensureSemantics();
    await tester.pump();
    expect(
        find.bySemanticsLabel(RegExp('Unread notification')), findsOneWidget);
    semantics.dispose();
  });
}

void downloadTest() {
  testWidgets(
      'download uses authenticated bytes and recovers from failure inside the sheet',
      (tester) async {
    FlutterSecureStorage.setMockInitialValues({});
    var failed = true;
    var saved = false;
    final api = ApiClient(client: MockClient((request) async {
      if (request.url.path.endsWith('/login')) {
        return json({
          'data': {
            'accessToken': 'access',
            'refreshToken': 'refresh',
            'user': {'email': 'a@example.local'}
          }
        });
      }
      if (request.url.path.endsWith('/download')) {
        expect(request.headers['authorization'], 'Bearer access');
        return failed
            ? http.Response('{"error":{"message":"File unavailable"}}', 503)
            : http.Response.bytes([1, 2, 3], 200);
      }
      return json({
        'data': [file('notes.txt')],
        'meta': {'page': 1, 'total': 1, 'totalPages': 1}
      });
    }));
    await api.login('a@example.local', 'password1');
    await tester.pumpWidget(MaterialApp(
        home: FilesScreen(
            api: api,
            saveFile: (file, bytes) async {
              expect(bytes, [1, 2, 3]);
              saved = true;
              return true;
            })));
    await tester.pumpAndSettle();
    await tester.tap(find.text('notes.txt'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Save to device'));
    await tester.pumpAndSettle();
    expect(find.text('File unavailable'), findsOneWidget);
    failed = false;
    await tester.tap(find.text('Save to device'));
    await tester.pumpAndSettle();
    expect(saved, true);
    expect(find.text('Saved to your device'), findsOneWidget);
  });
}

void uploadTests() {
  test('oversized metadata rejects the upload without reading the stream',
      () async {
    var read = false;
    Stream<Uint8List> source() async* {
      read = true;
      yield Uint8List(1);
    }

    await expectLater(readUploadBytes(source(), length: maxUploadBytes + 1),
        throwsA(isA<ApiException>()));
    expect(read, false);
  });
  test('unknown file size is bounded while streaming', () async {
    await expectLater(
        readUploadBytes(
            Stream.fromIterable([Uint8List(maxUploadBytes), Uint8List(1)])),
        throwsA(isA<ApiException>()));
  });
}

void main() {
  paginationTest();
  unreadTest();
  downloadTest();
  uploadTests();
}
