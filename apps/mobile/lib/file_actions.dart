import 'dart:typed_data';
import 'package:file_picker/file_picker.dart';
import 'api.dart';
import 'models.dart';

/// Resolves to the picked file's name and bytes, or null when cancelled.
typedef PickFile = Future<(String, Uint8List)?> Function();
typedef SaveFile = Future<bool> Function(StoredFile, Uint8List);

Future<(String, Uint8List)?> pickWithSystemDialog() async {
  final picked = await FilePicker.pickFiles(
      type: FileType.custom, allowedExtensions: uploadMimeTypes.keys.toList());
  if (picked.isEmpty) return null;
  final file = picked.first;
  return (
    file.name,
    await readUploadBytes(file.readAsByteStream(), length: file.lengthSync())
  );
}

Future<Uint8List> readUploadBytes(Stream<Uint8List> source,
    {int? length}) async {
  if (length != null && length > maxUploadBytes) throw _tooLarge();
  final bytes = BytesBuilder(copy: false);
  await for (final chunk in source) {
    if (bytes.length + chunk.length > maxUploadBytes) throw _tooLarge();
    bytes.add(chunk);
  }
  return bytes.takeBytes();
}

ApiException _tooLarge() => ApiException(
    'This file exceeds the upload limit of ${formatBytes(maxUploadBytes)}.');

Future<bool> saveWithSystemDialog(StoredFile file, Uint8List bytes) async =>
    await FilePicker.saveFile(
        fileName: file.name.replaceAll(RegExp(r'[/\\\x00-\x1f]'), '_'),
        bytes: bytes,
        mimeType: file.mimeType) !=
    null;

String formatBytes(int bytes) {
  if (bytes < 1024) return '$bytes B';
  if (bytes < 1024 * 1024) return '${(bytes / 1024).toStringAsFixed(1)} KB';
  return '${(bytes / (1024 * 1024)).toStringAsFixed(1)} MB';
}
