import 'package:flutter/material.dart';
import '../models.dart';

class NotificationTile extends StatelessWidget {
  const NotificationTile({super.key, required this.item, required this.onTap});
  final AppNotification item;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    final colors = Theme.of(context).colorScheme;
    return MergeSemantics(
        child: Semantics(
            label: item.read ? 'Read notification' : 'Unread notification',
            child: Card(
              color: item.read
                  ? colors.surfaceContainerLowest
                  : colors.surfaceContainerLow,
              child: ListTile(
                contentPadding: const EdgeInsets.all(16),
                isThreeLine: true,
                leading: CircleAvatar(
                    backgroundColor: colors.surfaceContainerLowest,
                    child: Icon(
                        item.read ? Icons.drafts : Icons.mark_email_unread,
                        color: colors.primary)),
                title: Text(item.title,
                    style: TextStyle(
                        fontWeight:
                            item.read ? FontWeight.w500 : FontWeight.w700)),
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
                onTap: onTap,
              ),
            )));
  }
}
