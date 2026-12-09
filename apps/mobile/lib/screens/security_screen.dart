import 'package:flutter/material.dart';
import '../api.dart';
import 'form_content.dart';

class SecurityScreen extends StatefulWidget {
  const SecurityScreen({super.key, required this.api});
  final ApiClient api;
  @override
  State<SecurityScreen> createState() => _SecurityScreenState();
}

class _SecurityScreenState extends State<SecurityScreen> {
  final _form = GlobalKey<FormState>();
  final _current = TextEditingController();
  final _password = TextEditingController();
  final _confirm = TextEditingController();
  String? _error;
  bool _pending = false;
  bool _obscured = true;

  @override
  void dispose() {
    _current.dispose();
    _password.dispose();
    _confirm.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    if (!(_form.currentState?.validate() ?? false)) return;
    setState(() {
      _pending = true;
      _error = null;
    });
    try {
      await widget.api.changePassword(_current.text, _password.text);
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(
          content: Text(
              'Password updated. Your other sessions have been signed out.')));
      Navigator.pop(context);
    } on Exception catch (error) {
      if (mounted) setState(() => _error = error.toString());
    } finally {
      if (mounted) setState(() => _pending = false);
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Password & security')),
        body: FormContent(
            child: SingleChildScrollView(
                padding: const EdgeInsets.all(24),
                child: Form(
                  key: _form,
                  child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Text('Keep your account secure',
                            style: Theme.of(context).textTheme.headlineSmall),
                        const SizedBox(height: 12),
                        const Text(
                            'Choose a password with 8–128 characters. Changing it signs out your other sessions.'),
                        const SizedBox(height: 28),
                        _field(
                            _current,
                            'Current password',
                            (value) => value?.isNotEmpty == true
                                ? null
                                : 'Enter your current password'),
                        const SizedBox(height: 20),
                        _field(
                            _password,
                            'New password',
                            (value) => (value?.length ?? 0) >= 8 &&
                                    (value?.length ?? 0) <= 128
                                ? null
                                : 'Use 8–128 characters'),
                        const SizedBox(height: 20),
                        _field(
                            _confirm,
                            'Confirm new password',
                            (value) => value == _password.text
                                ? null
                                : 'Passwords do not match'),
                        const SizedBox(height: 24),
                        if (_error != null)
                          Padding(
                              padding: const EdgeInsets.only(bottom: 16),
                              child: Semantics(
                                  liveRegion: true,
                                  child: Text(_error ?? '',
                                      style: TextStyle(
                                          color: Theme.of(context)
                                              .colorScheme
                                              .error)))),
                        FilledButton(
                            onPressed: _pending ? null : _save,
                            child: Text(
                                _pending ? 'Updating…' : 'Update password')),
                      ]),
                ))),
      );

  Widget _field(TextEditingController controller, String label,
          String? Function(String?) validator) =>
      TextFormField(
        controller: controller,
        obscureText: _obscured,
        validator: validator,
        enabled: !_pending,
        autocorrect: false,
        enableSuggestions: false,
        decoration: InputDecoration(
            labelText: label,
            suffixIcon: IconButton(
                tooltip: _obscured ? 'Show passwords' : 'Hide passwords',
                onPressed: () => setState(() => _obscured = !_obscured),
                icon: Icon(_obscured
                    ? Icons.visibility_outlined
                    : Icons.visibility_off_outlined))),
      );
}
