/** A page of a list, with the address of each page one can go to from it. */
export interface ApiPaginatedResponse<T> {
  items: T[];
  /** How many entries the whole list has. */
  total: number;
  self: string;
  first: string;
  /** None on the first page. */
  prev?: string;
  /** None on the last page. */
  next?: string;
  last: string;
}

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
