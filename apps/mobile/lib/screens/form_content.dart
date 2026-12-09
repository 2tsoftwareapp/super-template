import 'package:flutter/material.dart';

class FormContent extends StatelessWidget {
  const FormContent({super.key, required this.child});
  final Widget child;
  @override
  Widget build(BuildContext context) => Align(
      alignment: Alignment.topCenter,
      child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 640), child: child));
}
