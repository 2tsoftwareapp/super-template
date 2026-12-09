import 'package:flutter/material.dart';

class ListFooter extends StatelessWidget {
  const ListFooter(
      {super.key, required this.summary, this.onMore, this.loading = false});
  final String summary;
  final VoidCallback? onMore;
  final bool loading;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 16),
        child: Column(children: [
          Semantics(
              liveRegion: true,
              child:
                  Text(summary, style: Theme.of(context).textTheme.bodySmall)),
          if (loading)
            const Padding(
                padding: EdgeInsets.all(16),
                child: CircularProgressIndicator()),
          if (onMore != null)
            OutlinedButton.icon(
                onPressed: loading ? null : onMore,
                icon: const Icon(Icons.expand_more),
                label: const Text('Load more')),
        ]),
      );
}
