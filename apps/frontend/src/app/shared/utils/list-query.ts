import { computed, DestroyRef, inject, Signal, WritableSignal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ActivatedRouteSnapshot, CanActivateFn, Params, Router } from '@angular/router';
import { querySignal } from '@vertyll/ui/router';
import { UiSort } from '@vertyll/ui/table';
import { storedSignal } from '@vertyll/ui/utilities';
import { LocalStorage } from '../services/local-storage';

const PREFIX = 'filters:';

function storageKey(name: string, route: ActivatedRouteSnapshot): string {
  const projectId = route.paramMap.get('projectId');
  return projectId === null ? PREFIX + name : `${PREFIX}${name}:${projectId}`;
}

/** Opens a list as it was last narrowed and sorted, unless the address already says how. */
export function restoreFilters(name: string): CanActivateFn {
  return (route, state) => {
    const kept = inject(LocalStorage).get<Params>(storageKey(name, route), {});
    if (route.queryParamMap.keys.length > 0 || Object.keys(kept).length === 0) {
      return true;
    }
    return inject(Router).createUrlTree([state.url], { queryParams: kept });
  };
}

/** Remembers how the list of this page is narrowed and sorted, for {@link restoreFilters}. */
export function keepFilters(name: string): void {
  const storage = inject(LocalStorage);
  const route = inject(ActivatedRoute);
  route.queryParams.pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe(params => {
    const { page: _page, ...kept } = params;
    storage.set(storageKey(name, route.snapshot), kept);
  });
}

export interface SortQuery {
  readonly sort: Signal<UiSort | null>;
  readonly set: (sort: UiSort | null) => void;
}

/** The column a list is sorted by, kept in the address as `?sort=name`, or `?sort=-name` from the last to the first. */
export function sortQuery(columns: readonly string[]): SortQuery {
  const query = querySignal('sort', { isValid: value => columns.includes(value.replace(/^-/, '')) });
  return {
    sort: computed(() => parseSort(query())),
    set: sort => query.set(formatSort(sort)),
  };
}

export function parseSort(text: string): UiSort | null {
  if (!text) {
    return null;
  }
  return text.startsWith('-')
    ? { column: text.slice(1), direction: 'descending' }
    : { column: text, direction: 'ascending' };
}

export function formatSort(sort: UiSort | null): string {
  if (sort === null) {
    return '';
  }
  return sort.direction === 'descending' ? `-${sort.column}` : sort.column;
}

/** How many rows a page may have. */
export const PAGE_SIZES: readonly number[] = [10, 25, 50, 100];

export interface PageQuery {
  /** The page shown, from 1. */
  readonly page: Signal<number>;
  readonly set: (page: number) => void;
  /** How many rows a page has. */
  readonly size: WritableSignal<number>;
  /** How many entries come before the page. */
  readonly offset: Signal<number>;
}

/** The page of a list: its number is kept in the address, its size in the browser, the same for every list. */
export function pageQuery(): PageQuery {
  const query = querySignal('page', { isValid: value => /^[1-9]\d{0,6}$/.test(value) });
  const size = storedSignal('page_size', PAGE_SIZES[1], (value): value is number =>
    PAGE_SIZES.includes(value as number),
  );
  const page = computed(() => Number(query() || 1));
  return {
    page,
    set: page => query.set(page === 1 ? '' : String(page)),
    size,
    offset: computed(() => (page() - 1) * size()),
  };
}

/** Goes back to the last page there is when the one shown is gone, such as after a deletion. */
export function keepWithinPages(paging: PageQuery, total: Signal<number>): void {
  toObservable(computed(() => Math.ceil(total() / paging.size())))
    .pipe(takeUntilDestroyed())
    .subscribe(last => {
      if (last > 0 && paging.page() > last) {
        paging.set(last);
      }
    });
}
