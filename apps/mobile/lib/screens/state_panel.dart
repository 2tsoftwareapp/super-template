import 'package:flutter/material.dart';

class StatePanel extends StatelessWidget {
  const StatePanel(
      {super.key,
      required this.icon,
      required this.title,
      required this.message,
      this.action,
      this.onAction});

  final IconData icon;
  final String title;
  final String message;
  final String? action;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    final colors = Theme.of(context).colorScheme;
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 40),
      child: Column(mainAxisSize: MainAxisSize.min, children: [
        CircleAvatar(
            radius: 32,
            backgroundColor: colors.surfaceContainerLow,
            child: Icon(icon, size: 28, color: colors.primary)),
        const SizedBox(height: 20),
        Text(title,
            textAlign: TextAlign.center,
            style: Theme.of(context).textTheme.titleMedium),
        const SizedBox(height: 8),
        Text(message,
            textAlign: TextAlign.center,
            style: TextStyle(color: colors.onSurfaceVariant, height: 1.5)),
        if (action != null) ...[
          const SizedBox(height: 20),
          OutlinedButton(onPressed: onAction, child: Text(action ?? '')),
        ],
      ]),
    );
  }
}
