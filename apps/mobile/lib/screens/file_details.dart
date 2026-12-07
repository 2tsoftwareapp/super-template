import 'package:flutter/material.dart';
import '../models.dart';

class FileDetails extends StatelessWidget {
  const FileDetails({super.key, required this.file, required this.onDelete});
  final StoredFile file;
  final VoidCallback onDelete;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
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
            OutlinedButton.icon(
                onPressed: onDelete,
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
          Expanded(child: Text(value, textAlign: TextAlign.end)),
        ]),
      );
}
