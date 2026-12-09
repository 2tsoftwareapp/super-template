import 'package:flutter/material.dart';
import '../api.dart';
import '../file_actions.dart';
import '../models.dart';
import '../page_result.dart';
import 'file_details.dart';
import 'file_tile.dart';
import 'list_footer.dart';
import 'state_panel.dart';

export '../file_actions.dart' show PickFile, pickWithSystemDialog, formatBytes;

class FilesScreen extends StatefulWidget {
  const FilesScreen(
      {super.key,
      required this.api,
      this.pickFile = pickWithSystemDialog,
      this.saveFile = saveWithSystemDialog});
  final ApiClient api;
  final PickFile pickFile;
  final SaveFile saveFile;
  @override
  State<FilesScreen> createState() => _FilesScreenState();
}

class _FilesScreenState extends State<FilesScreen> {
  final _search = TextEditingController();
  List<StoredFile>? _files;
  PageResult<StoredFile>? _page;
  String? _error;
  bool _uploading = false;
  bool _deleting = false;
  bool _loading = false;
  bool _moreFailed = false;
  int _request = 0;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _search.dispose();
    super.dispose();
  }

  Future<void> _load({bool more = false}) async {
    if (more && _loading) return;
    final request = ++_request;
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final page =
          await widget.api.filePage(page: more ? (_page?.page ?? 0) + 1 : 1);
      if (!mounted || request != _request) return;
      setState(() {
        _page = page;
        _files = more
            ? {
                for (final file in [...?_files, ...page.items]) file.id: file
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

  Future<void> _upload() async {
    setState(() => _uploading = true);
    try {
      final picked = await widget.pickFile();
      if (picked == null || !mounted) return;
      final file = await widget.api.upload(picked.$1, picked.$2);
      _show('Uploaded ${file.name}');
      await _load();
    } on Exception catch (error) {
      _show(error.toString());
    } finally {
      if (mounted) setState(() => _uploading = false);
    }
  }

  void _show(String message) {
    if (mounted) {
      ScaffoldMessenger.of(context)
          .showSnackBar(SnackBar(content: Text(message)));
    }
  }

  void _open(StoredFile file) => showModalBottomSheet<void>(
        context: context,
        showDragHandle: true,
        isScrollControlled: true,
        builder: (sheetContext) => SingleChildScrollView(
            child: FileDetails(
          file: file,
          onSave: () => _download(file),
          onDelete: () {
            Navigator.pop(sheetContext);
            _delete(file);
          },
        )),
      );

  Future<bool> _download(StoredFile file) async {
    final bytes = await widget.api.download(file.id);
    if (!mounted) return false;
    return widget.saveFile(file, bytes);
  }

  Future<void> _delete(StoredFile file) async {
    final confirmed = await showDialog<bool>(
        context: context,
        builder: (context) => AlertDialog(
              title: const Text('Delete file?'),
              content: Text(
                  '${file.name} will be permanently removed. This cannot be undone.'),
              actions: [
                TextButton(
                    onPressed: () => Navigator.pop(context, false),
                    child: const Text('Cancel')),
                TextButton(
                    onPressed: () => Navigator.pop(context, true),
                    child: const Text('Delete'))
              ],
            ));
    if (confirmed != true || !mounted) return;
    setState(() => _deleting = true);
    try {
      await widget.api.deleteFile(file.id);
      _show('Deleted ${file.name}');
      await _load();
    } on Exception catch (error) {
      _show(error.toString());
    } finally {
      if (mounted) setState(() => _deleting = false);
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('My files'), actions: [
          IconButton(
              onPressed: _loading ? null : _load,
              icon: const Icon(Icons.refresh),
              tooltip: 'Refresh files')
        ]),
        floatingActionButton: FloatingActionButton.extended(
            onPressed: _uploading ? null : _upload,
            icon: _uploading
                ? const SizedBox.square(
                    dimension: 18,
                    child: CircularProgressIndicator(strokeWidth: 2))
                : const Icon(Icons.add),
            label: Text(_uploading ? 'Uploading…' : 'Upload')),
        body: _body(),
      );

  Widget _body() {
    final files = _files;
    if (files == null && _error != null) {
      return ListView(children: [
        StatePanel(
            icon: Icons.cloud_off_outlined,
            title: 'Could not load your files',
            message: _error ?? '',
            action: 'Retry',
            onAction: _load)
      ]);
    }
    if (files == null) return const Center(child: CircularProgressIndicator());
    final visible = files
        .where((file) =>
            file.name.toLowerCase().contains(_search.text.toLowerCase()))
        .toList();
    return RefreshIndicator(
        onRefresh: _load,
        child: ListView.builder(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.fromLTRB(24, 8, 24, 104),
          itemCount: visible.length + 2,
          itemBuilder: (context, index) {
            if (index == 0) return _toolbar();
            if (index == visible.length + 1) {
              return _footer(files, visible.isEmpty);
            }
            final file = visible[index - 1];
            return Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: FileTile(
                    file: file, onTap: _deleting ? null : () => _open(file)));
          },
        ));
  }

  Widget _toolbar() =>
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text('A little more organized.',
            style: Theme.of(context).textTheme.headlineSmall),
        const SizedBox(height: 8),
        Text(
            'Documents and images, up to ${formatBytes(maxUploadBytes)} per upload.',
            style: TextStyle(
                color: Theme.of(context).colorScheme.onSurfaceVariant)),
        const SizedBox(height: 24),
        TextField(
            controller: _search,
            onChanged: (_) => setState(() {}),
            decoration: const InputDecoration(
                labelText: 'Search loaded files',
                prefixIcon: Icon(Icons.search))),
        const SizedBox(height: 20),
        if (_error != null)
          StatePanel(
              icon: Icons.cloud_off_outlined,
              title:
                  _moreFailed ? 'Could not load more files' : 'Refresh failed',
              message: _error ?? '',
              action: 'Retry',
              onAction: () => _load(more: _moreFailed)),
        if (_deleting) const LinearProgressIndicator(),
      ]);

  Widget _footer(List<StoredFile> files, bool noMatches) => Column(children: [
        if (files.isEmpty)
          const StatePanel(
              icon: Icons.folder_open_outlined,
              title: 'Make room for your next idea',
              message: 'No files yet. Tap Upload.'),
        if (files.isNotEmpty && noMatches)
          const StatePanel(
              icon: Icons.search_off,
              title: 'No files match',
              message:
                  'Try a different name, clear your search or load more files.'),
        ListFooter(
            summary: '${files.length} of ${_page?.total ?? 0} files loaded',
            loading: _loading,
            onMore: _page?.hasMore == true ? () => _load(more: true) : null),
      ]);
}
