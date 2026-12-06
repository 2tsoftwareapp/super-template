export interface PageMeta {
  page: number;
  total: number;
  totalPages: number;
}

/** Empty page shape used before a paged response has loaded. */
export function createEmptyPageMeta(page = 1): PageMeta {
  return { page, total: 0, totalPages: 1 };
}
