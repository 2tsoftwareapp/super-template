import 'dart:typed_data';

import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';

import '../api.dart';
import '../models.dart';
import 'file_details.dart';
import 'state_panel.dart';

/// Resolves to the picked file's name and bytes, or null when cancelled.
typedef PickFile = Future<(String, Uint8List)?> Function();

Future<(String, Uint8List)?> pickWithSystemDialog() async {
  final picked = await FilePicker.pickFiles(
    type: FileType.custom,
    allowedExtensions: uploadMimeTypes.keys.toList(),
  );
  if (picked.isEmpty) return null;

  final file = picked.first;
  return (file.name, await file.readAsBytes());
}

String formatBytes(int bytes) {
  if (bytes < 1024) return '$bytes B';
  if (bytes < 1024 * 1024) return '${(bytes / 1024).toStringAsFixed(1)} KB';
  return '${(bytes / (1024 * 1024)).toStringAsFixed(1)} MB';
}

class FilesScreen extends StatefulWidget {
  const FilesScreen(
      {super.key, required this.api, this.pickFile = pickWithSystemDialog});
  final ApiClient api;
  final PickFile pickFile;
  @override
  State<FilesScreen> createState() => _FilesScreenState();
}

class _FilesScreenState extends State<FilesScreen> {
  final _search = TextEditingController();
  List<StoredFile>? _files;
  String? _error;
  bool _uploading = false;
  bool _deleting = false;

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

  Future<void> _load() async {
    try {
      final files = await widget.api.files();
      if (mounted) {
        setState(() {
          _files = files;
          _error = null;
        });
      }
    } on Exception catch (error) {
      if (mounted) setState(() => _error = error.toString());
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

  void _open(StoredFile file) {
    showModalBottomSheet<void>(
      context: context,
      showDragHandle: true,
      isScrollControlled: true,
      builder: (sheetContext) => SingleChildScrollView(
          child: FileDetails(
              file: file,
              onDelete: () {
                Navigator.pop(sheetContext);
                _delete(file);
              })),
    );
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
              onPressed: _load,
              icon: const Icon(Icons.refresh),
              tooltip: 'Refresh files'),
        ]),
        floatingActionButton: FloatingActionButton.extended(
          onPressed: _uploading ? null : _upload,
          icon: _uploading
              ? const SizedBox.square(
                  dimension: 18,
                  child: CircularProgressIndicator(strokeWidth: 2))
              : const Icon(Icons.add),
          label: Text(_uploading ? 'Uploading…' : 'Upload'),
        ),
        body: _body(),
      );

  Widget _body() {
    final files = _files;
    if (_error != null && files == null) {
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
        child: ListView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.fromLTRB(24, 8, 24, 104),
          children: [
            _libraryHeading(),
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
                  title: 'Refresh failed',
                  message: _error ?? '',
                  action: 'Retry',
                  onAction: _load),
            if (_deleting) const LinearProgressIndicator(),
            if (files.isEmpty)
              const StatePanel(
                  icon: Icons.folder_open_outlined,
                  title: 'Make room for your next idea',
                  message: 'No files yet. Tap Upload.'),
            if (files.isNotEmpty && visible.isEmpty)
              const StatePanel(
                  icon: Icons.search_off,
                  title: 'No files match',
                  message: 'Try a different name or clear your search.'),
            for (final file in visible)
              Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: _fileTile(file)),
          ],
        ));
  }

  Widget _libraryHeading() =>
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text('A little more organized.',
            style: Theme.of(context).textTheme.headlineSmall),
        const SizedBox(height: 8),
        Text(
            'Documents, images and everything you upload. Showing up to 50 recent files.',
            style: TextStyle(
                color: Theme.of(context).colorScheme.onSurfaceVariant)),
      ]);

  Widget _fileTile(StoredFile file) {
    final colors = Theme.of(context).colorScheme;
    return Card(
        child: ListTile(
      contentPadding: const EdgeInsets.all(16),
      leading: CircleAvatar(
          backgroundColor: colors.surfaceContainerLow,
          child: Icon(
              file.mimeType.startsWith('image/')
                  ? Icons.image_outlined
                  : Icons.description_outlined,
              color: colors.primary)),
      title: Text(file.name, maxLines: 2, overflow: TextOverflow.ellipsis),
      subtitle: Text('${file.mimeType} · ${formatBytes(file.sizeBytes)}'),
      trailing: const Icon(Icons.chevron_right),
      onTap: _deleting ? null : () => _open(file),
    ));
  }
}
