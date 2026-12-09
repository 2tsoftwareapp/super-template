import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:lean_mobile/api.dart';
import 'package:lean_mobile/screens/account_screen.dart';

void main() {
  testWidgets(
      'retrying a failed profile save preserves and resubmits the draft',
      (tester) async {
    tester.view.physicalSize = const Size(800, 1200);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    var saves = 0;
    final api = ApiClient(client: MockClient((request) async {
      if (request.method == 'PATCH') {
        saves++;
        if (saves == 1) {
          return http.Response('{"error":{"message":"Try again"}}', 503);
        }
        expect(jsonDecode(request.body)['displayName'], 'Edited name');
        return http.Response('{"data":{"displayName":"Edited name"}}', 200);
      }
      return http.Response('{"data":{"displayName":"Original name"}}', 200);
    }));
    await tester.pumpWidget(MaterialApp(
        home: AccountScreen(api: api, onSaved: () {}, onLogout: () {})));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextFormField), 'Edited name');
    await tester.tap(find.text('Save changes'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Retry'));
    await tester.pumpAndSettle();
    expect(saves, 2);
    expect(
        tester
            .widget<TextFormField>(find.byType(TextFormField))
            .controller
            ?.text,
        'Edited name');
    expect(find.text('Profile saved'), findsOneWidget);
  });
}
