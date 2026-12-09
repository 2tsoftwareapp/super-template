import 'dart:typed_data';
import 'package:http/http.dart' as http;
import 'package:http_parser/http_parser.dart';
import 'api_exception.dart';
import 'api_response.dart';
import 'auth_client.dart';
import 'models.dart';
import 'page_result.dart';

export 'api_exception.dart';
export 'auth_client.dart' show apiBaseUrl;
export 'session.dart';

const maxUploadBytes =
    int.fromEnvironment('MAX_UPLOAD_BYTES', defaultValue: 5 * 1024 * 1024);

class ApiClient extends AuthClient {
  ApiClient({super.client, super.store, super.requestTimeout});

  Future<Map<String, dynamic>> me() async =>
      ApiResponse.data(await json('GET', '/auth/me'), ApiResponse.object);

  Future<Map<String, dynamic>> updateProfile(String displayName) async {
    final profile = ApiResponse.data(
        await json('PATCH', '/auth/me', data: {'displayName': displayName}),
        ApiResponse.object);
    replaceUser(profile);
    return profile;
  }

  Future<void> changePassword(
      String currentPassword, String newPassword) async {
    final generation = sessionGeneration;
    final response = await json('POST', '/auth/change-password',
        data: {'currentPassword': currentPassword, 'newPassword': newPassword});
    await adoptSession(response, generation: generation);
  }

  Future<void> requestPasswordReset(String email) async {
    await json('POST', '/auth/forgot-password',
        data: {'email': email}, authenticated: false);
  }

  Future<void> deleteFile(String id) async {
    await json('DELETE', '/files/$id');
  }

  Future<void> markAllRead() async {
    await json('POST', '/notifications/read-all');
  }

  Future<void> markRead(String id) async {
    await json('PATCH', '/notifications/$id/read');
  }

  Future<List<AppNotification>> notifications() async => ApiResponse.data(
        await json('GET', '/notifications?limit=50'),
        (data) => (data as List<dynamic>)
            .map((item) => AppNotification.fromJson(ApiResponse.object(item)))
            .toList(),
      );

  Future<List<StoredFile>> files() async => ApiResponse.data(
        await json('GET', '/files?limit=50'),
        (data) => (data as List<dynamic>)
            .map((item) => StoredFile.fromJson(ApiResponse.object(item)))
            .toList(),
      );

  Future<Uint8List> download(String id) async =>
      (await json('GET', '/files/$id/download')).bodyBytes;

  Future<PageResult<StoredFile>> filePage({int page = 1}) async =>
      ApiResponse.envelope(await json('GET', '/files?page=$page&limit=20'),
          (body) => PageResult.fromJson(body, StoredFile.fromJson));

  Future<PageResult<AppNotification>> notificationPage(
          {int page = 1, bool unreadOnly = false}) async =>
      ApiResponse.envelope(
          await json('GET',
              '/notifications?page=$page&limit=20${unreadOnly ? '&status=unread' : ''}'),
          (body) => PageResult.fromJson(body, AppNotification.fromJson));

  /// Multipart upload to POST /files; the type comes from the file extension.
  Future<StoredFile> upload(String name, Uint8List bytes) async {
    final extension = name.contains('.') ? name.split('.').last : '';
    final mimeType = uploadMimeTypes[extension.toLowerCase()];
    if (mimeType == null) {
      throw ApiException('Only images, PDF, TXT and CSV files can be uploaded');
    }
    if (bytes.length > maxUploadBytes) {
      throw ApiException(
          'This file exceeds the upload limit of ${(maxUploadBytes / (1024 * 1024)).toStringAsFixed(0)} MB.');
    }
    final response = await send(
        '/files',
        (uri) => http.MultipartRequest('POST', uri)
          ..files.add(http.MultipartFile.fromBytes('file', bytes,
              filename: name, contentType: MediaType.parse(mimeType))));
    return ApiResponse.data(
        response, (data) => StoredFile.fromJson(ApiResponse.object(data)));
  }
}
