import 'dart:async';
import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'api_exception.dart';
import 'api_response.dart';
import 'session.dart';
import 'session_store.dart';

/// Android emulator reaches the host through 10.0.2.2; override with
/// --dart-define=API_BASE_URL=http://<lan-ip>:3001 for a physical device.
const apiBaseUrl = String.fromEnvironment('API_BASE_URL',
    defaultValue: 'http://10.0.2.2:3001');

class AuthClient extends ChangeNotifier {
  AuthClient(
      {http.Client? client,
      SessionStore? store,
      this.requestTimeout = const Duration(seconds: 20)})
      : _client = client ?? http.Client(),
        _store = store ?? SessionStore();

  final http.Client _client;
  final SessionStore _store;
  final Duration requestTimeout;
  Session? _session;
  Future<Session>? _refreshing;
  Future<void> _storageIdle = Future.value();
  int _generation = 0;
  bool _disposed = false;
  Session? get session => _session;
  @protected
  int get sessionGeneration => _generation;

  Future<Session> login(String email, String password) async {
    final generation = ++_generation;
    _refreshing = null;
    final response = await json('POST', '/auth/login',
        data: {'email': email, 'password': password}, authenticated: false);
    return adoptSession(response, generation: generation);
  }

  /// Signs back in with the stored refresh token; null when there is none or
  /// the server rejected it. Outages (5xx, network) keep the token and throw.
  Future<Session?> restore() async {
    final generation = _generation;
    final token = await _store.readRefreshToken();
    _check(generation);
    if (token == null) return null;
    try {
      return await _refresh(token, generation);
    } on ApiException catch (error) {
      if (error.statusCode != 401 && error.statusCode != 403) rethrow;
      return null;
    }
  }

  /// Local state is cleared first, so the device is signed out even when the
  /// server cannot be reached; that network error is still reported.
  Future<void> logout() async {
    final token = _session?.refreshToken;
    _generation++;
    _session = null;
    _refreshing = null;
    if (!_disposed) notifyListeners();
    await _storage(_store.clear);
    if (token != null) {
      await json('POST', '/auth/logout',
          data: {'refreshToken': token}, authenticated: false);
    }
  }

  void replaceUser(Map<String, dynamic> user) {
    final current = _session;
    if (current == null) return;
    _session = Session(
        accessToken: current.accessToken,
        refreshToken: current.refreshToken,
        user: user);
    notifyListeners();
  }

  Future<Session> adoptSession(http.Response response,
      {int? generation}) async {
    final expected = generation ?? _generation;
    _check(expected);
    final next = ApiResponse.data(
        response, (value) => Session.fromJson(ApiResponse.object(value)));
    await _storage(() async {
      _check(expected);
      await _store.saveRefreshToken(next.refreshToken);
      _check(expected);
      _session = next;
      notifyListeners();
    });
    return next;
  }

  Future<void> _storage(Future<void> Function() action) async {
    final previous = _storageIdle;
    final done = Completer<void>();
    _storageIdle = done.future;
    await previous;
    try {
      await action();
    } finally {
      done.complete();
    }
  }

  Future<void> _expire(int generation) async {
    if (generation != _generation || _disposed) return;
    _generation++;
    _session = null;
    _refreshing = null;
    notifyListeners();
    await _storage(_store.clear);
  }

  void _check(int generation) {
    if (_disposed || generation != _generation) {
      throw ApiException('Your session changed. Please sign in again.',
          statusCode: 401, code: 'session_changed');
    }
  }

  Future<Session> _refresh(String token, int generation) async {
    final pending = _refreshing;
    if (pending != null) return pending;
    final future = _rotate(token, generation);
    _refreshing = future;
    try {
      return await future;
    } finally {
      if (identical(_refreshing, future)) _refreshing = null;
    }
  }

  Future<Session> _rotate(String token, int generation) async {
    try {
      final response = await json('POST', '/auth/refresh',
          data: {'refreshToken': token}, authenticated: false);
      return await adoptSession(response, generation: generation);
    } on ApiException catch (error) {
      if (error.statusCode == 401 || error.statusCode == 403) {
        await _expire(generation);
      }
      rethrow;
    }
  }

  Future<http.Response> json(String method, String path,
          {Map<String, String>? data, bool authenticated = true}) =>
      send(path, (uri) {
        final request = http.Request(method, uri);
        if (data != null) {
          request.headers['content-type'] = 'application/json';
          request.body = jsonEncode(data);
        }
        return request;
      }, authenticated: authenticated);

  /// The access token lives 15 minutes: on 401 refresh once and resend.
  Future<http.Response> send(String path, http.BaseRequest Function(Uri) build,
      {bool authenticated = true}) async {
    final generation = _generation;
    final token = _session?.accessToken;
    var response = await _network(path, build, authenticated ? token : null);
    _check(generation);
    final current = _session;
    if (response.statusCode == 401 && authenticated && current != null) {
      if (current.accessToken == token) {
        await _refresh(current.refreshToken, generation);
      }
      _check(generation);
      response = await _network(path, build, _session?.accessToken);
      _check(generation);
      if (response.statusCode == 401) await _expire(generation);
    }
    if (response.statusCode >= 300) throw ApiResponse.failure(response);
    return response;
  }

  Future<http.Response> _network(
      String path, http.BaseRequest Function(Uri) build, String? token) async {
    Future<http.Response> execute() async {
      final request = build(Uri.parse('$apiBaseUrl/api/v1$path'));
      if (token != null) request.headers['authorization'] = 'Bearer $token';
      return http.Response.fromStream(await _client.send(request));
    }

    try {
      return await execute().timeout(requestTimeout);
    } on TimeoutException {
      throw ApiException('The request timed out. Please try again.',
          code: 'timeout');
    } on http.ClientException {
      throw ApiException(
          'Unable to connect. Check your connection and try again.',
          code: 'network_error');
    }
  }

  @override
  void dispose() {
    _disposed = true;
    _generation++;
    _client.close();
    super.dispose();
  }
}
