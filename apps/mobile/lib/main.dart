import 'package:flutter/material.dart';

import 'api.dart';
import 'screens/startup_screen.dart';
import 'workspace_theme.dart';

void main() {
  runApp(const LeanApp());
}

class LeanApp extends StatefulWidget {
  const LeanApp({super.key, this.api});
  final ApiClient? api;
  @override
  State<LeanApp> createState() => _LeanAppState();
}

class _LeanAppState extends State<LeanApp> {
  late final ApiClient _api = widget.api ?? ApiClient();
  final _navigator = GlobalKey<NavigatorState>();

  @override
  void initState() {
    super.initState();
    _api.addListener(_authChanged);
  }

  void _authChanged() {
    if (_api.session == null) {
      _navigator.currentState?.popUntil((route) => route.isFirst);
    }
  }

  @override
  void dispose() {
    _api.removeListener(_authChanged);
    if (widget.api == null) _api.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => MaterialApp(
        navigatorKey: _navigator,
        title: 'Super Template',
        debugShowCheckedModeBanner: false,
        theme: WorkspaceTheme.build(Brightness.light),
        darkTheme: WorkspaceTheme.build(Brightness.dark),
        home: StartupScreen(api: _api),
      );
}
