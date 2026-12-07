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

  @override
  Widget build(BuildContext context) => PopScope(
        canPop: _selected == 0,
        onPopInvokedWithResult: (didPop, _) {
          if (!didPop) _select(0);
        },
        child: Scaffold(
          body: IndexedStack(index: _selected, children: [
            for (var index = 0; index < 4; index++)
              _visited.contains(index) ? _page(index) : const SizedBox.shrink(),
          ]),
          bottomNavigationBar: NavigationBar(
            selectedIndex: _selected,
            onDestinationSelected: _signingOut ? null : _select,
            destinations: const [
              NavigationDestination(
                  icon: Icon(Icons.home_outlined),
                  selectedIcon: Icon(Icons.home),
                  label: 'Home'),
              NavigationDestination(
                  icon: Icon(Icons.folder_outlined),
                  selectedIcon: Icon(Icons.folder),
                  label: 'Files'),
              NavigationDestination(
                  icon: Icon(Icons.notifications_none),
                  selectedIcon: Icon(Icons.notifications),
                  label: 'Inbox'),
              NavigationDestination(
                  icon: Icon(Icons.person_outline),
                  selectedIcon: Icon(Icons.person),
                  label: 'Account'),
            ],
          ),
        ),
      );
}
