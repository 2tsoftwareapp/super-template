class Session {
  Session(
      {required this.accessToken,
      required this.refreshToken,
      required Map<String, dynamic> user})
      : user = Map.unmodifiable(user);

  factory Session.fromJson(Map<String, dynamic> data) {
    final access = data['accessToken'];
    final refresh = data['refreshToken'];
    final user = data['user'];
    if (access is! String ||
        access.isEmpty ||
        refresh is! String ||
        refresh.isEmpty ||
        user is! Map<String, dynamic>) {
      throw const FormatException('Invalid session');
    }
    for (final field in ['displayName', 'email']) {
      if (user.containsKey(field) && user[field] is! String) {
        throw const FormatException('Invalid session user');
      }
    }
    return Session(accessToken: access, refreshToken: refresh, user: user);
  }

  final String accessToken;
  final String refreshToken;
  final Map<String, dynamic> user;

  String get displayName =>
      user['displayName'] is String ? user['displayName'] as String : 'User';
}
