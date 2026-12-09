Map<String, Object?> apiEnvelope(Object? data) => {
      'data': data,
      if (data is List)
        'meta': {
          'page': 1,
          'total': data.length,
          'totalPages': 1,
          'unread': data
              .whereType<Map>()
              .where((item) =>
                  item.containsKey('readAt') && item['readAt'] == null)
              .length,
        },
    };
