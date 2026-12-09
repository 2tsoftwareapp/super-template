import 'package:flutter/material.dart';

import '../api.dart';
import 'account_screen.dart';
import 'files_screen.dart';
import 'notifications_screen.dart';
import 'overview_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key, required this.api, required this.session});
  final ApiClient api;
  final Session session;
  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _selected = 0;
  int _profileVersion = 0;
  bool _signingOut = false;
  final _visited = {0};

  void _select(int index) => setState(() {
        if (index == 0 && _selected != 0) _profileVersion++;
        _selected = index;
        _visited.add(index);
      });

  Future<void> _logout() async {
    if (_signingOut) return;
    final confirmed = await showDialog<bool>(
        context: context,
        builder: (context) => AlertDialog(
              title: const Text('Sign out?'),
              content: const Text('You can sign back in at any time.'),
              actions: [
                TextButton(
                    onPressed: () => Navigator.pop(context, false),
                    child: const Text('Cancel')),
                TextButton(
                    onPressed: () => Navigator.pop(context, true),
                    child: const Text('Sign out'))
              ],
            ));
    if (confirmed != true || !mounted) return;
    setState(() => _signingOut = true);
    final messenger = ScaffoldMessenger.of(context);
    try {
      await widget.api.logout();
    } on Exception {
      messenger.showSnackBar(const SnackBar(
          content: Text(
              'Signed out on this device; server sign-out could not be confirmed.')));
    }
  }

  Widget _page(int index) => switch (index) {
        0 => OverviewScreen(
            key: ValueKey(_profileVersion),
            api: widget.api,
            onNavigate: _select,
            onLogout: _logout),
        1 => FilesScreen(api: widget.api),
        2 => NotificationsScreen(api: widget.api),
        _ => AccountScreen(
            api: widget.api,
            onLogout: _logout,
            onSaved: () => setState(() => _profileVersion++)),
      };

  static const _destinations = [
    (Icons.home_outlined, Icons.home, 'Home'),
    (Icons.folder_outlined, Icons.folder, 'Files'),
    (Icons.notifications_none, Icons.notifications, 'Inbox'),
    (Icons.person_outline, Icons.person, 'Account'),
  ];

  Widget _navigation(bool wide) => wide
      ? SafeArea(
          child: NavigationRail(
          minWidth: 112,
          labelType: NavigationRailLabelType.all,
          selectedIndex: _selected,
          onDestinationSelected: _signingOut ? null : _select,
          destinations: [
            for (final destination in _destinations)
              NavigationRailDestination(
                  icon: Icon(destination.$1),
                  selectedIcon: Icon(destination.$2),
                  label: Text(destination.$3))
          ],
        ))
      : NavigationBar(
          selectedIndex: _selected,
          onDestinationSelected: _signingOut ? null : _select,
          destinations: [
            for (final destination in _destinations)
              NavigationDestination(
                  icon: Icon(destination.$1),
                  selectedIcon: Icon(destination.$2),
                  label: destination.$3)
          ],
        );

  @override
  Widget build(BuildContext context) => PopScope(
        canPop: _selected == 0,
        onPopInvokedWithResult: (didPop, _) {
          if (!didPop) _select(0);
        },
        child: LayoutBuilder(builder: (context, constraints) {
          final wide = constraints.maxWidth >= 840;
          final pages = IndexedStack(index: _selected, children: [
            for (var index = 0; index < 4; index++)
              _visited.contains(index) ? _page(index) : const SizedBox.shrink(),
          ]);
          return Scaffold(
            body: Row(children: [
              if (wide) _navigation(true),
              if (wide) const VerticalDivider(width: 1),
              Expanded(
                  child: Align(
                      alignment: Alignment.topCenter,
                      child: ConstrainedBox(
                          constraints: const BoxConstraints(maxWidth: 960),
                          child: pages))),
            ]),
            bottomNavigationBar: wide ? null : _navigation(false),
          );
        }),
      );
}
