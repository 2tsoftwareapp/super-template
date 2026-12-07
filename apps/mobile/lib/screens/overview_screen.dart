import 'package:flutter/material.dart';
import '../api.dart';
import '../models.dart';
import 'state_panel.dart';
import 'workspace_metric.dart';

class OverviewScreen extends StatefulWidget {
  const OverviewScreen(
      {super.key,
      required this.api,
      required this.onNavigate,
      required this.onLogout});
  final ApiClient api;
  final ValueChanged<int> onNavigate;
  final VoidCallback onLogout;
  @override
  State<OverviewScreen> createState() => _OverviewScreenState();
}

class _OverviewScreenState extends State<OverviewScreen> {
  Map<String, dynamic>? _profile;
  List<StoredFile>? _files;
  List<AppNotification>? _notifications;
  String? _error;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final profile = await widget.api.me();
      final files = await widget.api.files();
      final notifications = await widget.api.notifications();
      if (mounted) {
        setState(() {
          _profile = profile;
          _files = files;
          _notifications = notifications;
          _error = null;
        });
      }
    } on Exception catch (error) {
      // Keep the session data shown; the profile call is a nicety.
      if (mounted) setState(() => _error = error.toString());
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(
            title: Row(mainAxisSize: MainAxisSize.min, children: [
              Icon(Icons.layers_outlined,
                  color: Theme.of(context).colorScheme.primary),
              const SizedBox(width: 8),
              const Flexible(
                  child:
                      Text('Super Template', overflow: TextOverflow.ellipsis)),
            ]),
            actions: [
              IconButton(
                  onPressed: widget.onLogout,
                  icon: const Icon(Icons.logout),
                  tooltip: 'Sign out')
            ]),
        body: RefreshIndicator(
            onRefresh: _load,
            child: ListView(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(24),
              children: [
                _greeting(),
                const SizedBox(height: 28),
                if (_loading)
                  const Padding(
                      padding: EdgeInsets.only(bottom: 16),
                      child: LinearProgressIndicator()),
                if (_error != null)
                  StatePanel(
                      icon: Icons.cloud_off_outlined,
                      title: 'Some updates are unavailable',
                      message: _error ?? '',
                      action: 'Retry',
                      onAction: _load),
                _metrics(),
                const SizedBox(height: 28),
                _latestUpdate(),
                const SizedBox(height: 28),
                _accountShortcut(),
                const SizedBox(height: 16),
              ],
            )),
      );

  Widget _greeting() {
    final theme = Theme.of(context);
    final profile = _profile ?? widget.api.session?.user ?? {};
    final name = profile['displayName'] as String? ?? 'Your workspace';
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Text('Welcome back,',
          style: TextStyle(
              color: theme.colorScheme.onSurfaceVariant, fontSize: 16)),
      const SizedBox(height: 4),
      Text(name, style: theme.textTheme.headlineLarge),
      const SizedBox(height: 12),
      Text('A little less busy. A lot more connected.',
          style: TextStyle(color: theme.colorScheme.onSurfaceVariant)),
    ]);
  }

  Widget _metrics() =>
      Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Expanded(
            child: WorkspaceMetric(
                icon: Icons.folder_open_outlined,
                label: 'Recent files',
                value: _files?.length.toString() ?? '—',
                onTap: () => widget.onNavigate(1))),
        const SizedBox(width: 16),
        Expanded(
            child: WorkspaceMetric(
                icon: Icons.notifications_none,
                label: 'Unread updates',
                value: _notifications
                        ?.where((item) => !item.read)
                        .length
                        .toString() ??
                    '—',
                onTap: () => widget.onNavigate(2))),
      ]);

  Widget _latestUpdate() {
    final items = _notifications;
    final latest = items != null && items.isNotEmpty ? items.first : null;
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Row(children: [
        Expanded(
            child: Text('Latest update',
                style: Theme.of(context).textTheme.titleMedium)),
        TextButton(
            onPressed: () => widget.onNavigate(2),
            child: const Text('View all'))
      ]),
      const SizedBox(height: 8),
      Card(
          child: ListTile(
        contentPadding: const EdgeInsets.all(20),
        leading: Icon(Icons.notifications_outlined,
            color: Theme.of(context).colorScheme.primary),
        title: Text(
            latest?.title ??
                (items == null ? 'Your inbox' : 'You’re all caught up'),
            maxLines: 2,
            overflow: TextOverflow.ellipsis),
        subtitle: Padding(
            padding: const EdgeInsets.only(top: 8),
            child: Text(
                latest?.body ??
                    'Notifications and important updates will appear here.',
                maxLines: 3,
                overflow: TextOverflow.ellipsis)),
        onTap: () => widget.onNavigate(2),
      )),
      const SizedBox(height: 8),
      Text('Overview of your 50 most recent files and updates.',
          style: Theme.of(context).textTheme.bodySmall),
    ]);
  }

  Widget _accountShortcut() =>
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text('Make it yours', style: Theme.of(context).textTheme.titleMedium),
        const SizedBox(height: 16),
        Card(
            child: Column(children: [
          ListTile(
              contentPadding:
                  const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
              leading: const Icon(Icons.person_outline),
              title: const Text('Your account'),
              subtitle: const Text('Profile and security settings'),
              trailing: const Icon(Icons.chevron_right),
              onTap: () => widget.onNavigate(3)),
          const Divider(height: 1, indent: 20, endIndent: 20),
          ListTile(
              contentPadding:
                  const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
              leading: const Icon(Icons.folder_outlined),
              title: const Text('My files'),
              subtitle: const Text('Upload and organize documents'),
              trailing: const Icon(Icons.chevron_right),
              onTap: () => widget.onNavigate(1)),
        ])),
      ]);
}
