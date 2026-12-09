class PageResult<T> {
  const PageResult._(this.items, this._meta);
  factory PageResult.fromJson(
      Map<String, dynamic> body, T Function(Map<String, dynamic>) parse) {
    final data = body['data'];
    final meta = body['meta'];
    if (data is! List || meta is! Map<String, dynamic>) {
      throw const FormatException('Invalid page');
    }
    final page = _count(meta['page']);
    if (page == 0) throw const FormatException('Invalid page number');
    return PageResult._(
        List.unmodifiable(
            data.map((value) => parse(value as Map<String, dynamic>))),
        (
          page: page,
          total: _count(meta['total']),
          totalPages: _count(meta['totalPages']),
          unread: _count(meta['unread'] ?? 0)
        ));
  }
  static int _count(Object? value) {
    if (value is! int || value < 0) {
      throw const FormatException('Invalid page metadata');
    }
    return value;
  }

  final List<T> items;
  final ({int page, int total, int totalPages, int unread}) _meta;
  int get page => _meta.page;
  int get total => _meta.total;
  int get totalPages => _meta.totalPages;
  int get unread => _meta.unread;
  bool get hasMore => page < totalPages;
}
