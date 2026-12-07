import 'package:flutter/material.dart';

class WorkspaceMetric extends StatelessWidget {
  const WorkspaceMetric(
      {super.key,
      required this.icon,
      required this.label,
      required this.value,
      required this.onTap});
  final IconData icon;
  final String label;
  final String value;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Card(
        child: InkWell(
      borderRadius: BorderRadius.circular(20),
      onTap: onTap,
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Icon(icon, color: theme.colorScheme.primary, size: 28),
          const SizedBox(height: 24),
          Text(value, style: theme.textTheme.headlineLarge),
          const SizedBox(height: 4),
          Text(label, style: theme.textTheme.bodyMedium),
        ]),
      ),
    ));
  }
}
