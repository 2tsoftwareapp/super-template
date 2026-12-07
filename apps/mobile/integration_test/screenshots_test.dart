import 'dart:convert';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:lean_mobile/main.dart' as app;
import 'package:lean_mobile/screens/home_screen.dart';

void main() {
  final binding = IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('captures the live mobile account flow', (tester) async {
    app.main();
    await tester.pumpAndSettle();
    if (find.byTooltip('Sign out').evaluate().isNotEmpty) {
      await tester.tap(find.byTooltip('Sign out'));
      await tester.pumpAndSettle();
      await tester.tap(find.widgetWithText(TextButton, 'Sign out'));
      await tester.pumpAndSettle();
    }
    expect(find.text('Email'), findsOneWidget);
    await binding.takeScreenshot('mobile-login');
    await tester.enterText(
        find.byType(TextField).at(0),
        const String.fromEnvironment('DEMO_EMAIL',
            defaultValue: 'demo@example.local'));
    await tester.enterText(
        find.byType(TextField).at(1),
        const String.fromEnvironment('DEMO_PASSWORD',
            defaultValue: 'DemoUser123!'));
    await tester.tap(find.byType(FilledButton));
    await tester.pumpAndSettle();
    expect(find.text('Home'), findsOneWidget);
    final api = tester.widget<HomeScreen>(find.byType(HomeScreen)).api;
    if (!(await api.files())
        .any((file) => file.name == 'workspace-notes.txt')) {
      await api.upload(
          'workspace-notes.txt',
          Uint8List.fromList(
              utf8.encode('Welcome to your Super Template workspace.')));
    }
    await tester.tap(find.text('Files'));
    await tester.pumpAndSettle();
    expect(find.text('workspace-notes.txt'), findsOneWidget);
    await binding.takeScreenshot('mobile-files');
    await tester.tap(find.text('Home'));
    await tester.pumpAndSettle();
    await binding.takeScreenshot('mobile-home');
    await tester.tap(find.text('Inbox'));
    await tester.pumpAndSettle();
    expect(find.text('Welcome aboard'), findsOneWidget);
    await binding.takeScreenshot('mobile-notifications');
    await tester.tap(find.text('Account'));
    await tester.pumpAndSettle();
    expect(find.text('Save changes'), findsOneWidget);
    await binding.takeScreenshot('mobile-account');
  });
}
