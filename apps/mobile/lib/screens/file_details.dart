import 'package:flutter/material.dart';
import '../models.dart';

class FileDetails extends StatefulWidget {
  const FileDetails(
      {super.key,
      required this.file,
      required this.onDelete,
      required this.onSave});
  final StoredFile file;
  final VoidCallback onDelete;
  final Future<bool> Function() onSave;
  @override
  State<FileDetails> createState() => _FileDetailsState();
}

class _FileDetailsState extends State<FileDetails> {
  bool _saving = false;
  bool _saved = false;
  String? _error;
  Future<void> _save() async {
    setState(() {
      _saving = true;
      _saved = false;
      _error = null;
    });
    try {
      final saved = await widget.onSave();
      if (mounted) setState(() => _saved = saved);
    } on Exception catch (error) {
      if (mounted) setState(() => _error = error.toString());
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final file = widget.file;
    return SafeArea(
        child: Padding(
      padding: const EdgeInsets.fromLTRB(24, 8, 24, 24),
      child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Icon(Icons.description_outlined,
                size: 40, color: theme.colorScheme.primary),
            const SizedBox(height: 20),
            Text(file.name,
                style: theme.textTheme.headlineSmall,
                textAlign: TextAlign.center),
            const SizedBox(height: 24),
            _row('File type', file.mimeType),
            _row('Size', '${file.sizeBytes} bytes'),
            _row(
                'Uploaded',
                MaterialLocalizations.of(context)
                    .formatMediumDate(file.createdAt.toLocal())),
            const SizedBox(height: 24),
            if (_error != null || _saved)
              Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: Semantics(
                      liveRegion: true,
                      child: Text(_error ?? 'Saved to your device',
                          style: TextStyle(
                              color: _error != null
                                  ? theme.colorScheme.error
                                  : theme.colorScheme.primary)))),
            FilledButton.icon(
                onPressed: _saving ? null : _save,
                icon: const Icon(Icons.download_outlined),
                label: Text(_saving ? 'Saving file…' : 'Save to device')),
            const SizedBox(height: 12),
            OutlinedButton.icon(
                onPressed: _saving ? null : widget.onDelete,
                style: OutlinedButton.styleFrom(
                    foregroundColor: theme.colorScheme.error),
                icon: const Icon(Icons.delete_outline),
                label: const Text('Delete file')),
          ]),
    ));
  }

  Widget _row(String label, String value) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 8),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          SizedBox(width: 100, child: Text(label)),
          Expanded(child: Text(value, textAlign: TextAlign.end))
        ]),
      );
}
