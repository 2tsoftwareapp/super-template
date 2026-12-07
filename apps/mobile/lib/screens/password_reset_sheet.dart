import 'package:flutter/material.dart';
import '../api.dart';

class PasswordResetSheet extends StatefulWidget {
  const PasswordResetSheet({super.key, required this.api, required this.email});
  final ApiClient api;
  final String email;
  @override
  State<PasswordResetSheet> createState() => _PasswordResetSheetState();
}

class _PasswordResetSheetState extends State<PasswordResetSheet> {
  late final _email = TextEditingController(text: widget.email);
  final _form = GlobalKey<FormState>();
  bool _pending = false;
  bool _sent = false;
  String? _error;

  @override
  void dispose() {
    _email.dispose();
    super.dispose();
  }

  Future<void> _send() async {
    if (!(_form.currentState?.validate() ?? false)) return;
    setState(() {
      _pending = true;
      _error = null;
    });
    try {
      await widget.api.requestPasswordReset(_email.text.trim());
      if (mounted) setState(() => _sent = true);
    } on Exception catch (error) {
      if (mounted) setState(() => _error = error.toString());
    } finally {
      if (mounted) setState(() => _pending = false);
    }
  }

  @override
  Widget build(BuildContext context) => SafeArea(
          child: SingleChildScrollView(
        padding: EdgeInsets.fromLTRB(
            24, 8, 24, MediaQuery.viewInsetsOf(context).bottom + 24),
        child: Form(
            key: _form,
            child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(_sent ? 'Check your inbox' : 'Reset your password',
                      style: Theme.of(context).textTheme.headlineSmall),
                  const SizedBox(height: 16),
                  Text(_sent
                      ? 'If an account matches that email, a reset link is on its way. Open the link in your email to choose a new password.'
                      : 'Enter your account email and we’ll send you a reset link.'),
                  const SizedBox(height: 24),
                  if (!_sent)
                    TextFormField(
                        controller: _email,
                        enabled: !_pending,
                        keyboardType: TextInputType.emailAddress,
                        decoration: const InputDecoration(labelText: 'Email'),
                        validator: (value) =>
                            RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$')
                                    .hasMatch(value?.trim() ?? '')
                                ? null
                                : 'Enter a valid email address'),
                  if (_error != null)
                    Padding(
                        padding: const EdgeInsets.only(top: 16),
                        child: Text(_error ?? '',
                            style: TextStyle(
                                color: Theme.of(context).colorScheme.error))),
                  const SizedBox(height: 24),
                  FilledButton(
                      onPressed: _pending
                          ? null
                          : _sent
                              ? () => Navigator.pop(context)
                              : _send,
                      child: Text(_sent
                          ? 'Done'
                          : _pending
                              ? 'Sending…'
                              : 'Send reset link')),
                ])),
      ));
}
