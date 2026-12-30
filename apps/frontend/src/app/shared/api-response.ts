/** A page of a list, with the address of each page one can go to from it. */
export interface ApiPaginatedResponse<T> {
  items: T[];
  self: string;
  first: string;
  /** None on the first page. */
  prev?: string;
  /** None on the last page. */
  next?: string;
  last: string;
}

/** A page of a list that was asked for with {@link WITH_TOTAL}. */
export interface ApiCountedResponse<T> extends ApiPaginatedResponse<T> {
  /** How many entries the whole list has. */
  total: number;
}

/** The header that asks how many entries the list has, which the API counts only for who shows it. */
export const WITH_TOTAL = { Prefer: 'return=total-count' };

/** The part of a list to ask for. */
export interface PageParams {
  limit?: number;
  /** Where the page starts, as a link to it says; the start of the list when there is none. */
  cursor?: string;
}

/** A whole list, for one that stays short. */
export interface ApiListResponse<T> {
  items: T[];
}
