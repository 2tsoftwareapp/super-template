import 'package:flutter/material.dart';

import '../api.dart';
import 'password_reset_sheet.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key, required this.api});
  final ApiClient api;
  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _email = TextEditingController();
  final _password = TextEditingController();
  final _form = GlobalKey<FormState>();
  bool _pending = false;
  bool _obscured = true;
  String? _error;

  @override
  void dispose() {
    _email.dispose();
    _password.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!(_form.currentState?.validate() ?? false)) return;
    FocusScope.of(context).unfocus();
    setState(() {
      _pending = true;
      _error = null;
    });
    try {
      await widget.api.login(_email.text.trim(), _password.text);
    } on ApiException catch (error) {
      if (mounted) setState(() => _error = error.message);
    } catch (_) {
      if (mounted) {
        setState(() =>
            _error = 'Unable to connect. Check your connection and try again.');
      }
    } finally {
      if (mounted) setState(() => _pending = false);
    }
  }

  void _reset() => showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      builder: (_) =>
          PasswordResetSheet(api: widget.api, email: _email.text.trim()));

  @override
  Widget build(BuildContext context) => Scaffold(
          body: SafeArea(
              child: LayoutBuilder(
        builder: (context, constraints) => SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: ConstrainedBox(
            constraints: BoxConstraints(
                minHeight:
                    (constraints.maxHeight - 48).clamp(0, double.infinity)),
            child: Center(
                child: ConstrainedBox(
                    constraints: const BoxConstraints(maxWidth: 420),
                    child: _content())),
          ),
        ),
      )));

  Widget _content() {
    final theme = Theme.of(context);
    return Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          Row(children: [
            Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                    color: theme.colorScheme.primary,
                    borderRadius: BorderRadius.circular(16)),
                child: Icon(Icons.layers_outlined,
                    color: theme.colorScheme.onPrimary, size: 28)),
            const SizedBox(width: 12),
            Expanded(
                child:
                    Text('Super Template', style: theme.textTheme.titleMedium))
          ]),
          const SizedBox(height: 48),
          Text('Your workspace.\nA little closer.',
              style: theme.textTheme.headlineLarge),
          const SizedBox(height: 16),
          Text('Welcome back. Sign in to pick up where you left off.',
              style: TextStyle(
                  color: theme.colorScheme.onSurfaceVariant, height: 1.6)),
          const SizedBox(height: 32),
          Form(key: _form, child: AutofillGroup(child: _fields())),
          const SizedBox(height: 32),
          Text('Your files, updates and account. Together in one place.',
              textAlign: TextAlign.center,
              style: theme.textTheme.bodySmall
                  ?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
        ]);
  }

  Widget _fields() =>
      Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        TextFormField(
            controller: _email,
            enabled: !_pending,
            keyboardType: TextInputType.emailAddress,
            autofillHints: const [AutofillHints.username],
            autocorrect: false,
            textInputAction: TextInputAction.next,
            decoration: const InputDecoration(
                labelText: 'Email', prefixIcon: Icon(Icons.mail_outline)),
            validator: (value) => RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$')
                    .hasMatch(value?.trim() ?? '')
                ? null
                : 'Enter a valid email address'),
        const SizedBox(height: 20),
        TextFormField(
            controller: _password,
            enabled: !_pending,
            obscureText: _obscured,
            autofillHints: const [AutofillHints.password],
            autocorrect: false,
            enableSuggestions: false,
            textInputAction: TextInputAction.done,
            onFieldSubmitted: (_) {
              if (!_pending) _submit();
            },
            validator: (value) =>
                value?.isNotEmpty == true ? null : 'Enter your password',
            decoration: InputDecoration(
                labelText: 'Password',
                prefixIcon: const Icon(Icons.lock_outline),
                suffixIcon: IconButton(
                    tooltip: _obscured ? 'Show password' : 'Hide password',
                    onPressed: () => setState(() => _obscured = !_obscured),
                    icon: Icon(_obscured
                        ? Icons.visibility_outlined
                        : Icons.visibility_off_outlined)))),
        Align(
            alignment: Alignment.centerRight,
            child: TextButton(
                onPressed: _pending ? null : _reset,
                child: const Text('Forgot password?'))),
        if (_error != null)
          Padding(
              padding: const EdgeInsets.only(bottom: 16),
              child: Semantics(
                  liveRegion: true,
                  child: Text(_error ?? '',
                      style: TextStyle(
                          color: Theme.of(context).colorScheme.error)))),
        const SizedBox(height: 8),
        FilledButton(
            onPressed: _pending ? null : _submit,
            child: Text(_pending ? 'Signing in…' : 'Sign in')),
      ]);
}
