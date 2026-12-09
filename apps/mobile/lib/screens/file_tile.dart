import 'package:flutter/material.dart';
import '../file_actions.dart';
import '../models.dart';

class FileTile extends StatelessWidget {
  const FileTile({super.key, required this.file, this.onTap});
  final StoredFile file;
  final VoidCallback? onTap;
  @override
  Widget build(BuildContext context) {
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
      onTap: onTap,
    ));
  }
}
