import 'package:flutter/material.dart';
import '../api.dart';
import '../models.dart';
import '../page_result.dart';
import 'list_footer.dart';
import 'notification_tile.dart';
import 'state_panel.dart';

class NotificationsScreen extends StatefulWidget {
  const NotificationsScreen({super.key, required this.api});
  final ApiClient api;
  @override
  State<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends State<NotificationsScreen> {
  List<AppNotification>? _items;
  PageResult<AppNotification>? _page;
  String? _error;
  bool _unreadOnly = false;
  bool _markingAll = false;
  bool _loading = false;
  bool _moreFailed = false;
  int _request = 0;
  final _opening = <String>{};

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load({bool more = false}) async {
    if (more && _loading) return;
    final request = ++_request;
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final page = await widget.api.notificationPage(
          page: more ? (_page?.page ?? 0) + 1 : 1, unreadOnly: _unreadOnly);
      if (!mounted || request != _request) return;
      setState(() {
        _page = page;
        _items = more
            ? {
                for (final item in [...?_items, ...page.items]) item.id: item
              }.values.toList()
            : page.items;
      });
    } on Exception catch (error) {
      if (mounted && request == _request) {
        setState(() {
          _error = error.toString();
          _moreFailed = more;
        });
      }
    } finally {
      if (mounted && request == _request) setState(() => _loading = false);
    }
  }

  void _filter(bool unread) {
    if (_unreadOnly == unread) return;
    setState(() {
      _unreadOnly = unread;
      _items = null;
    });
    _load();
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
                ],
              ))),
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
              onPressed: _markingAll || _loading || (_page?.unread ?? 0) == 0
                  ? null
                  : _markAll,
              icon: const Icon(Icons.done_all))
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
            onAction: _load)
      ]);
    }
    if (items == null) return const Center(child: CircularProgressIndicator());
    final visible = items.where((item) => !_unreadOnly || !item.read).toList();
    return ListView.builder(
      padding: const EdgeInsets.all(24),
      physics: const AlwaysScrollableScrollPhysics(),
      itemCount: visible.length + 2,
      itemBuilder: (context, index) {
        if (index == 0) return _toolbar();
        if (index == visible.length + 1) return _footer(visible);
        final item = visible[index - 1];
        return Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: NotificationTile(item: item, onTap: () => _open(item)));
      },
    );
  }

  Widget _toolbar() =>
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text('Your inbox', style: Theme.of(context).textTheme.headlineSmall),
        const SizedBox(height: 8),
        Text('A place for the updates that matter.',
            style: TextStyle(
                color: Theme.of(context).colorScheme.onSurfaceVariant)),
        const SizedBox(height: 20),
        Wrap(spacing: 8, children: [
          ChoiceChip(
              label: const Text('All updates'),
              selected: !_unreadOnly,
              onSelected: (_) => _filter(false)),
          ChoiceChip(
              label: Text('Unread (${_page?.unread ?? 0})'),
              selected: _unreadOnly,
              onSelected: (_) => _filter(true)),
        ]),
        const SizedBox(height: 20),
        if (_error != null)
          StatePanel(
              icon: Icons.cloud_off_outlined,
              title: _moreFailed
                  ? 'Could not load more updates'
                  : 'Refresh failed',
              message: _error ?? '',
              action: 'Retry',
              onAction: () => _load(more: _moreFailed)),
        if (_markingAll) const LinearProgressIndicator(),
      ]);

  Widget _footer(List<AppNotification> visible) => Column(children: [
        if (visible.isEmpty)
          StatePanel(
              icon: Icons.notifications_none,
              title: _unreadOnly
                  ? 'You’re all caught up'
                  : 'A quieter inbox, for now',
              message: _unreadOnly
                  ? 'No unread notifications. Switch to All updates to see your history.'
                  : 'No notifications yet. New updates will appear here.'),
        ListFooter(
            summary:
                '${_items?.length ?? 0} of ${_page?.total ?? 0} updates loaded',
            loading: _loading,
            onMore: _page?.hasMore == true ? () => _load(more: true) : null),
      ]);
}
