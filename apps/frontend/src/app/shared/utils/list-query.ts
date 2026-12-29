import { computed, DestroyRef, inject, linkedSignal, Signal, untracked, WritableSignal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ActivatedRouteSnapshot, CanActivateFn, Params, Router } from '@angular/router';
import { querySignal } from '@vertyll/ui/router';
import { UiSort } from '@vertyll/ui/table';
import { storedSignal } from '@vertyll/ui/utilities';
import { ApiPaginatedResponse, PageParams } from '../api-response';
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
    const kept = Object.fromEntries(Object.entries(params).filter(([name]) => name !== 'page' && name !== 'cursor'));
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

export interface CursorPages {
  /** The page shown, from 1. */
  readonly page: Signal<number>;
  readonly set: (page: number) => void;
  /** How many pages the list has, one at the least. */
  readonly count: Signal<number>;
  /** The page as the API takes it. */
  readonly params: Signal<PageParams>;
}

/** What a table's paginator shows and changes. */
export interface Paging {
  /** The page shown, from 1. */
  readonly page: Signal<number>;
  readonly set: (page: number) => void;
  /** How many rows a page has. */
  readonly size: WritableSignal<number>;
}

export interface PageQuery extends CursorPages, Paging {}

/** A page: its number, and the cursor from the link that led to it, which says where it starts. */
export interface PagePlace {
  readonly page: number;
  readonly cursor: string;
}

export const FIRST_PAGE: PagePlace = { page: 1, cursor: '' };

/**
 * The page of a list: its number and its cursor are kept in the address, its size in the browser, the same for every
 * list.
 *
 * @param shown - the page that is loaded, whose links lead to the others
 */
export function pageQuery(shown: () => ApiPaginatedResponse<unknown> | undefined): PageQuery {
  const { page, set, size } = numbered();
  const cursor = querySignal('cursor');
  const place = computed(() => ({ page: page(), cursor: cursor() }));
  const go = (to: PagePlace): void => {
    cursor.set(to.cursor);
    set(to.page);
  };
  return { ...cursorPages(shown, size, place, go), size };
}

/** The page of a list that comes whole and is cut into pages here, never past the last one there is. */
export function wholeListPaging(total: () => number): Paging {
  const { page, set, size } = numbered();
  return { page: computed(() => Math.min(page(), Math.max(1, Math.ceil(total() / size())))), set, size };
}

function numbered(): Paging {
  const query = querySignal('page', { isValid: value => /^[1-9]\d{0,6}$/.test(value) });
  return {
    page: computed(() => Number(query() || 1)),
    set: page => query.set(page === 1 ? '' : String(page)),
    size: storedSignal('page_size', PAGE_SIZES[1], (value): value is number => PAGE_SIZES.includes(value as number)),
  };
}

/** The pages of a list one can go to from the one shown, by its links: the first, the ones next to it and the last. */
export function cursorPages(
  shown: () => ApiPaginatedResponse<unknown> | undefined,
  size: () => number,
  place: Signal<PagePlace>,
  go: (place: PagePlace) => void,
): CursorPages {
  const count = computed(() => Math.max(1, Math.ceil((shown()?.total ?? 0) / size())));
  const number = computed(() => place().page);
  // The number belongs to the links: while another page loads, both stay those of the page shown, and lead from it. The
  // list may have changed since the number was counted, but its first and its last page are known by having no link.
  const numberOfShown = linkedSignal<ApiPaginatedResponse<unknown> | undefined, number | undefined>({
    source: shown,
    computation: links => {
      if (!links) {
        return undefined;
      }
      if (!links.prev) {
        return 1;
      }
      return links.next ? untracked(number) : untracked(count);
    },
  });
  const page = computed(() => {
    const shownNumber = numberOfShown();
    return shownNumber === undefined ? number() : Math.min(shownNumber, count());
  });
  const follow = (to: number, link: string | undefined): void => go({ page: to, cursor: link ? cursorOf(link) : '' });
  // All that was on the page may be gone, such as after its last entry was deleted.
  toObservable(computed(shown))
    .pipe(takeUntilDestroyed())
    .subscribe(links => {
      if (links?.items.length === 0 && links.prev) {
        follow(count(), links.prev);
      }
    });
  return {
    page,
    count,
    set: to => {
      const links = shown();
      if (to <= 1) {
        go(FIRST_PAGE);
      } else if (to === page() + 1) {
        follow(to, links?.next);
      } else {
        follow(to, to === page() - 1 ? links?.prev : links?.last);
      }
    },
    params: computed(() => ({ limit: size(), ...(place().cursor && { cursor: place().cursor }) })),
  };
}

function cursorOf(link: string): string {
  return new URL(link).searchParams.get('cursor') ?? '';
}
