import 'package:flutter/material.dart';
import '../api.dart';
import 'security_screen.dart';
import 'form_content.dart';
import 'state_panel.dart';

class AccountScreen extends StatefulWidget {
  const AccountScreen(
      {super.key,
      required this.api,
      required this.onSaved,
      required this.onLogout});
  final ApiClient api;
  final VoidCallback onSaved;
  final VoidCallback onLogout;
  @override
  State<AccountScreen> createState() => _AccountScreenState();
}

class _AccountScreenState extends State<AccountScreen> {
  final _name = TextEditingController();
  final _form = GlobalKey<FormState>();
  Map<String, dynamic>? _profile;
  String? _error;
  bool _loading = true;
  bool _saving = false;
  bool _saveFailed = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _name.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    try {
      final profile = await widget.api.me();
      if (mounted) {
        setState(() {
          _profile = profile;
          if (_name.text.isEmpty) {
            _name.text = profile['displayName'] as String? ?? '';
          }
          _error = null;
        });
      }
    } on Exception catch (error) {
      if (mounted) setState(() => _error = error.toString());
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _save() async {
    if (!(_form.currentState?.validate() ?? false)) return;
    setState(() {
      _saving = true;
      _saveFailed = false;
      _error = null;
    });
    try {
      final profile = await widget.api.updateProfile(_name.text.trim());
      if (!mounted) return;
      setState(() => _profile = profile);
      widget.onSaved();
      ScaffoldMessenger.of(context)
          .showSnackBar(const SnackBar(content: Text('Profile saved')));
    } on Exception catch (error) {
      if (mounted) {
        setState(() {
          _error = error.toString();
          _saveFailed = true;
        });
      }
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Account')),
        body: FormContent(
            child: _loading
                ? const Center(child: CircularProgressIndicator())
                : ListView(
                    padding: const EdgeInsets.all(24),
                    children: [
                      _identity(),
                      const SizedBox(height: 28),
                      if (_error != null)
                        StatePanel(
                            icon: Icons.error_outline,
                            title: 'We could not complete that',
                            message: _error ?? '',
                            action: 'Retry',
                            onAction:
                                _saving ? null : (_saveFailed ? _save : _load)),
                      _profileForm(),
                      const SizedBox(height: 28),
                      Text('Security',
                          style: Theme.of(context).textTheme.titleMedium),
                      const SizedBox(height: 16),
                      Card(
                          child: ListTile(
                              contentPadding: const EdgeInsets.all(16),
                              leading: const Icon(Icons.lock_outline),
                              title: const Text('Password & security'),
                              subtitle: const Text('Update your password'),
                              trailing: const Icon(Icons.chevron_right),
                              onTap: () => Navigator.push(
                                  context,
                                  MaterialPageRoute<void>(
                                      builder: (_) =>
                                          SecurityScreen(api: widget.api))))),
                      const SizedBox(height: 28),
                      OutlinedButton.icon(
                          onPressed: widget.onLogout,
                          icon: const Icon(Icons.logout),
                          label: const Text('Sign out'),
                          style: OutlinedButton.styleFrom(
                              foregroundColor:
                                  Theme.of(context).colorScheme.error)),
                      const SizedBox(height: 24),
                      Text('Super Template · Your personal workspace',
                          textAlign: TextAlign.center,
                          style: Theme.of(context).textTheme.bodySmall),
                    ],
                  )),
      );

  Widget _identity() {
    final profile = _profile ?? widget.api.session?.user ?? {};
    final name = profile['displayName'] as String? ?? 'Your account';
    final email = profile['email'] as String? ?? '';
    final colors = Theme.of(context).colorScheme;
    return Column(children: [
      CircleAvatar(
          radius: 36,
          backgroundColor: colors.primaryContainer,
          child: Text(name.isEmpty ? '?' : name.characters.first.toUpperCase(),
              style:
                  TextStyle(fontSize: 28, color: colors.onPrimaryContainer))),
      const SizedBox(height: 16),
      Text(name,
          textAlign: TextAlign.center,
          style: Theme.of(context).textTheme.headlineSmall),
      const SizedBox(height: 8),
      Text(email,
          textAlign: TextAlign.center,
          style: TextStyle(color: colors.onSurfaceVariant)),
    ]);
  }

  Widget _profileForm() => Form(
      key: _form,
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Text('Personal information',
            style: Theme.of(context).textTheme.titleMedium),
        const SizedBox(height: 16),
        TextFormField(
            controller: _name,
            enabled: !_saving,
            textCapitalization: TextCapitalization.words,
            autofillHints: const [AutofillHints.name],
            maxLength: 100,
            decoration: const InputDecoration(
                labelText: 'Display name',
                prefixIcon: Icon(Icons.person_outline)),
            validator: (value) => value?.trim().isNotEmpty == true
                ? null
                : 'Enter a display name'),
        const SizedBox(height: 16),
        FilledButton(
            onPressed: _saving ? null : _save,
            child: Text(_saving ? 'Saving…' : 'Save changes')),
      ]));
}
