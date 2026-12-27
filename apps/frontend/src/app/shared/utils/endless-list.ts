import { HttpClient } from '@angular/common/http';
import { computed, inject, linkedSignal, Signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';
import { ApiPaginatedResponse } from '../defs/api-response.defs';

/** A list that is loaded page by page, as a person comes to its end. */
export interface EndlessList<T> {
  /** All that is loaded so far; `undefined` until the first page is there. */
  readonly items: Signal<readonly T[] | undefined>;
  readonly loading: Signal<boolean>;
  readonly failed: Signal<boolean>;
  readonly hasMore: Signal<boolean>;
  /** Loads the next page, or tries again the one that failed. */
  more(): void;
  /** Starts anew from the first page; what is loaded stays until it is there. */
  reload(): void;
}

/**
 * Called where `inject` may be.
 *
 * @param first - gives the first page, whose link leads to the next one
 * @param reset - what the whole list depends on, such as the language; once it changes, the list starts anew
 */
export function endlessList<T>(
  first: () => Observable<ApiPaginatedResponse<T>>,
  reset: () => unknown = () => null,
): EndlessList<T> {
  const http = inject(HttpClient);
  const link = linkedSignal<unknown, string | undefined>({ source: reset, computation: () => undefined });
  const resource = rxResource({
    params: () => ({ link: link(), reset: reset() }),
    stream: ({ params }) => (params.link ? http.get<ApiPaginatedResponse<T>>(params.link) : first()),
  });
  const page = computed(() => (resource.hasValue() ? resource.value() : undefined));
  const loaded = linkedSignal<ApiPaginatedResponse<T> | undefined, Loaded<T> | undefined>({
    source: page,
    computation: (shown, previous) => {
      const before = previous?.value;
      if (!shown) {
        return before;
      }
      const items = shown.self === shown.first ? shown.items : [...(before?.items ?? []), ...shown.items];
      return { items, next: shown.next };
    },
  });
  return {
    items: computed(() => loaded()?.items),
    loading: resource.isLoading,
    failed: computed(() => resource.error() !== undefined),
    hasMore: computed(() => loaded()?.next !== undefined),
    more: () => (resource.error() ? resource.reload() : link.set(loaded()?.next)),
    reload: () => (link() ? link.set(undefined) : resource.reload()),
  };
}

interface Loaded<T> {
  readonly items: readonly T[];
  readonly next: string | undefined;
}
