import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:lean_mobile/main.dart' as app;
import 'package:lean_mobile/screens/home_screen.dart';

Future<void> waitUntil(WidgetTester tester, bool Function() ready) async {
  for (var attempt = 0; attempt < 200 && !ready(); attempt++) {
    await tester.pump(const Duration(milliseconds: 100));
  }
  expect(ready(), true);
  await tester.pump(const Duration(milliseconds: 500));
}

Future<void> visible(WidgetTester tester, Finder target) =>
    waitUntil(tester, () => target.evaluate().isNotEmpty);

Future<void> signIn(WidgetTester tester) async {
  await tester.enterText(
      find.byType(TextField).at(0),
      const String.fromEnvironment('DEMO_EMAIL',
          defaultValue: 'demo@example.local'));
  await tester.enterText(
      find.byType(TextField).at(1),
      const String.fromEnvironment('DEMO_PASSWORD',
          defaultValue: 'DemoUser123!'));
  await tester.tap(find.byType(FilledButton));
  await visible(tester, find.text('Home'));
  final api = tester.widget<HomeScreen>(find.byType(HomeScreen)).api;
  if (!(await api.filePage())
      .items
      .any((file) => file.name == 'workspace-notes.txt')) {
    await api.upload(
        'workspace-notes.txt',
        Uint8List.fromList(
            utf8.encode('Welcome to your Super Template workspace.')));
  }
}

void main() {
  final binding = IntegrationTestWidgetsFlutterBinding.ensureInitialized();
  const prefix =
      String.fromEnvironment('SCREENSHOT_PREFIX', defaultValue: 'mobile');
  testWidgets('captures the live mobile account flow', (tester) async {
    app.main();
    await waitUntil(
        tester,
        () =>
            find.text('Email').evaluate().isNotEmpty ||
            find.byTooltip('Sign out').evaluate().isNotEmpty);
    if (find.byTooltip('Sign out').evaluate().isNotEmpty) {
      await tester.tap(find.byTooltip('Sign out'));
      await visible(tester, find.widgetWithText(TextButton, 'Sign out'));
      await tester.tap(find.widgetWithText(TextButton, 'Sign out'));
      await visible(tester, find.text('Email'));
    }
    if (Platform.isAndroid) {
      await binding.convertFlutterSurfaceToImage();
      await tester.pump();
    }
    await binding.takeScreenshot('$prefix-login');
    await signIn(tester);
    await tester.tap(find.text('Files'));
    await visible(tester, find.text('workspace-notes.txt'));
    await binding.takeScreenshot('$prefix-files');
    await tester.tap(find.text('Home'));
    await visible(tester, find.text('Welcome aboard'));
    await binding.takeScreenshot('$prefix-home');
    await tester.tap(find.text('Inbox'));
    await visible(tester, find.text('Welcome aboard'));
    await binding.takeScreenshot('$prefix-notifications');
    await tester.tap(find.text('Account'));
    await visible(tester, find.text('Save changes'));
    await binding.takeScreenshot('$prefix-account');
    await tester.ensureVisible(find.text('Password & security'));
    await tester.pump(const Duration(milliseconds: 300));
    await tester.tap(find.text('Password & security').hitTestable());
    await visible(tester, find.text('Current password'));
    await binding.takeScreenshot('$prefix-security');
  });
}
