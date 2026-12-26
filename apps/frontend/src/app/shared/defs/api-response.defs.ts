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
  /** How many entries come before those here. */
  offset: number;
  limit: number;
};
