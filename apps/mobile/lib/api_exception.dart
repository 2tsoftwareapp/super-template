class ApiException implements Exception {
  ApiException(this.message, {this.statusCode, this.code, this.requestId});

  final String message;
  final int? statusCode;
  final String? code;
  final String? requestId;

  @override
  String toString() => message;
}
