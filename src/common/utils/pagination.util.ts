export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  pageCount: number;
}

export const createPaginationMeta = (total: number, page = 1, limit = 10): PaginationMeta => {
  const pageCount = Math.ceil(total / limit) || 1;
  return { total, page, limit, pageCount };
};
