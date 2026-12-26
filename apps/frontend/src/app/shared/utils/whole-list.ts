import { forkJoin, map, Observable, of, switchMap } from 'rxjs';
import { ApiPaginatedResponse } from '../defs/api-response.defs';

/** The most entries the API gives at once. */
export const MOST_AT_ONCE = 100;

export interface WholeList<T> {
  readonly items: T[];
  /** Whether there are more entries than were to be loaded. */
  readonly cut: boolean;
}

/**
 * Loads a list that a page needs at once, where the API gives it part by part.
 *
 * @param most - how many entries to load at the most
 * @param load - gives a part: how many entries to skip, and how many to give
 */
export function wholeList<T>(
  most: number,
  load: (offset: number, limit: number) => Observable<ApiPaginatedResponse<T>>,
): Observable<WholeList<T>> {
  return load(0, Math.min(MOST_AT_ONCE, most)).pipe(
    switchMap(({ items, pagination: { total } }) => {
      const rest: Observable<ApiPaginatedResponse<T>>[] = [];
      for (let offset = MOST_AT_ONCE; offset < Math.min(total, most); offset += MOST_AT_ONCE) {
        rest.push(load(offset, Math.min(MOST_AT_ONCE, most - offset)));
      }
      const all =
        rest.length === 0
          ? of(items)
          : forkJoin(rest).pipe(map(parts => [items, ...parts.map(part => part.items)].flat()));
      return all.pipe(map(loaded => ({ items: loaded, cut: total > most })));
    }),
  );
}
