export interface ApiPaginatedResponse<T> {
  items: T[];
  pagination: PaginationMeta;
}

/** A whole list, for one that stays short. */
export interface ApiListResponse<T> {
  items: T[];
}

export type PaginationMeta = {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasMore: boolean;
};
