import 'dart:convert';
import 'package:http/http.dart' as http;
import 'api_exception.dart';

class ApiResponse {
  static T data<T>(http.Response response, T Function(Object?) parse) =>
      envelope(response, (body) => parse(body['data']));

  static T envelope<T>(
      http.Response response, T Function(Map<String, dynamic>) parse) {
    try {
      final body = _decode(response);
      if (!body.containsKey('data')) {
        throw const FormatException('Missing data');
      }
      return parse(body);
    } on FormatException {
      throw ApiException(
          'The server returned an invalid response. Please retry.',
          code: 'invalid_response');
    } on TypeError {
      throw ApiException(
          'The server returned an invalid response. Please retry.',
          code: 'invalid_response');
    }
  }

  static Map<String, dynamic> object(Object? value) {
    if (value is! Map<String, dynamic>) {
      throw const FormatException('Expected an object');
    }
    for (final field in ['email', 'displayName']) {
      if (value.containsKey(field) && value[field] is! String) {
        throw const FormatException('Invalid profile');
      }
    }
    return value;
  }

  static ApiException failure(http.Response response) {
    final error = _decode(response)['error'];
    final message = error is Map<String, dynamic> ? error['message'] : null;
    final code = error is Map<String, dynamic> ? error['code'] : null;
    return ApiException(
        message is String ? message : 'The request failed. Please try again.',
        statusCode: response.statusCode,
        code: code is String ? code : null,
        requestId: response.headers['x-request-id']);
  }

  /// A proxy error page is not JSON; treat it as an empty envelope.
  static Map<String, dynamic> _decode(http.Response response) {
    try {
      final decoded = jsonDecode(utf8.decode(response.bodyBytes));
      return decoded is Map<String, dynamic> ? decoded : <String, dynamic>{};
    } on FormatException {
      return <String, dynamic>{};
    }
  }
}
