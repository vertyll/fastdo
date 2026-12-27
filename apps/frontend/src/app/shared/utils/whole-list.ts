import { Observable, of, switchMap } from 'rxjs';
import { ApiPaginatedResponse } from '../defs/api-response.defs';

/** The most entries the API gives at once. */
export const MOST_AT_ONCE = 100;

export interface WholeList<T> {
  readonly items: T[];
  /** Whether there are more entries than were to be loaded. */
  readonly cut: boolean;
}

/**
 * Loads a list that a page needs at once, where the API gives it page by page.
 *
 * @param most - how many entries to load at the most
 * @param first - gives the first page
 * @param follow - gives the page a link leads to
 */
export function wholeList<T>(
  most: number,
  first: Observable<ApiPaginatedResponse<T>>,
  follow: (link: string) => Observable<ApiPaginatedResponse<T>>,
): Observable<WholeList<T>> {
  const gather = (before: readonly T[], page: ApiPaginatedResponse<T>): Observable<WholeList<T>> => {
    const items = [...before, ...page.items];
    return page.next && items.length < most
      ? follow(page.next).pipe(switchMap(next => gather(items, next)))
      : of({ items: items.slice(0, most), cut: items.length > most || page.next !== undefined });
  };
  return first.pipe(switchMap(page => gather([], page)));
}
