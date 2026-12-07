import 'package:flutter/material.dart';

import '../api.dart';
import '../models.dart';
import 'state_panel.dart';

class NotificationsScreen extends StatefulWidget {
  const NotificationsScreen({super.key, required this.api});
  final ApiClient api;
  @override
  State<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends State<NotificationsScreen> {
  List<AppNotification>? _items;
  String? _error;
  bool _unreadOnly = false;
  bool _markingAll = false;
  final _opening = <String>{};

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final items = await widget.api.notifications();
      if (mounted) {
        setState(() {
          _items = items;
          _error = null;
        });
      }
    } on Exception catch (error) {
      if (mounted) setState(() => _error = error.toString());
    }
  }

  Future<void> _open(AppNotification item) async {
    if (!_opening.add(item.id)) return;
    try {
      if (!item.read) {
        await widget.api.markRead(item.id);
        await _load();
      }
    } on Exception catch (error) {
      _show(error.toString());
    } finally {
      _opening.remove(item.id);
    }
    if (!mounted) return;
    await showModalBottomSheet<void>(
      context: context,
      showDragHandle: true,
      isScrollControlled: true,
      builder: (context) => SafeArea(
          child: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(24, 8, 24, 32),
        child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(item.title,
                  style: Theme.of(context).textTheme.headlineSmall),
              const SizedBox(height: 8),
              Text(MaterialLocalizations.of(context)
                  .formatMediumDate(item.createdAt.toLocal())),
              const SizedBox(height: 24),
              Text(item.body, style: Theme.of(context).textTheme.bodyLarge),
            ]),
      )),
    );
  }

  Future<void> _markAll() async {
    setState(() => _markingAll = true);
    try {
      await widget.api.markAllRead();
      await _load();
      _show('All notifications marked as read');
    } on Exception catch (error) {
      _show(error.toString());
    } finally {
      if (mounted) setState(() => _markingAll = false);
    }
  }

  void _show(String message) {
    if (mounted) {
      ScaffoldMessenger.of(context)
          .showSnackBar(SnackBar(content: Text(message)));
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Notifications'), actions: [
          IconButton(
              tooltip: 'Mark all read',
              onPressed:
                  _markingAll || !(_items?.any((item) => !item.read) ?? false)
                      ? null
                      : _markAll,
              icon: const Icon(Icons.done_all)),
        ]),
        body: RefreshIndicator(onRefresh: _load, child: _body()),
      );

  Widget _body() {
    final items = _items;
    if (_error != null && items == null) {
      return ListView(children: [
        StatePanel(
            icon: Icons.cloud_off_outlined,
            title: 'Could not load notifications',
            message: _error ?? '',
            action: 'Retry',
            onAction: _load),
      ]);
    }
    if (items == null) return const Center(child: CircularProgressIndicator());
    final visible = items.where((item) => !_unreadOnly || !item.read).toList();
    return ListView(
        padding: const EdgeInsets.all(24),
        physics: const AlwaysScrollableScrollPhysics(),
        children: [
          Text('Your inbox', style: Theme.of(context).textTheme.headlineSmall),
          const SizedBox(height: 8),
          Text(
              'A place for the updates that matter. Showing up to 50 recent notifications.',
              style: TextStyle(
                  color: Theme.of(context).colorScheme.onSurfaceVariant)),
          const SizedBox(height: 20),
          Wrap(spacing: 8, children: [
            ChoiceChip(
                label: const Text('All updates'),
                selected: !_unreadOnly,
                onSelected: (_) => setState(() => _unreadOnly = false)),
            ChoiceChip(
                label: Text(
                    'Unread (${items.where((item) => !item.read).length})'),
                selected: _unreadOnly,
                onSelected: (_) => setState(() => _unreadOnly = true)),
          ]),
          const SizedBox(height: 20),
          if (_error != null)
            StatePanel(
                icon: Icons.cloud_off_outlined,
                title: 'Refresh failed',
                message: _error ?? '',
                action: 'Retry',
                onAction: _load),
          if (_markingAll) const LinearProgressIndicator(),
          if (visible.isEmpty)
            StatePanel(
                icon: Icons.notifications_none,
                title: _unreadOnly
                    ? 'You’re all caught up'
                    : 'A quieter inbox, for now',
                message: 'No notifications yet. New updates will appear here.'),
          for (final item in visible)
            Padding(
                padding: const EdgeInsets.only(bottom: 12), child: _tile(item)),
        ]);
  }

  Widget _tile(AppNotification item) {
    final colors = Theme.of(context).colorScheme;
    return Card(
        color: item.read
            ? colors.surfaceContainerLowest
            : colors.surfaceContainerLow,
        child: ListTile(
          contentPadding: const EdgeInsets.all(16),
          isThreeLine: true,
          leading: CircleAvatar(
              backgroundColor: colors.surfaceContainerLowest,
              child: Icon(item.read ? Icons.drafts : Icons.mark_email_unread,
                  color: colors.primary)),
          title: Text(item.title,
              style: TextStyle(
                  fontWeight: item.read ? FontWeight.w500 : FontWeight.w700)),
          subtitle: Padding(
              padding: const EdgeInsets.only(top: 8),
              child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(item.body,
                        maxLines: 2, overflow: TextOverflow.ellipsis),
                    const SizedBox(height: 8),
                    Text(
                        MaterialLocalizations.of(context)
                            .formatMediumDate(item.createdAt.toLocal()),
                        style: Theme.of(context).textTheme.labelSmall),
                  ])),
          onTap: () => _open(item),
        ));
  }
}
