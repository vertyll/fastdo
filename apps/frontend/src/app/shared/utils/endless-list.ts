import { computed, linkedSignal, Signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { map, Observable } from 'rxjs';
import { ApiPaginatedResponse } from '../defs/api-response.defs';

/** A list that is loaded part by part, as a person comes to its end. */
export interface EndlessList<T> {
  /** All that is loaded so far; `undefined` until the first part is there. */
  readonly items: Signal<readonly T[] | undefined>;
  readonly loading: Signal<boolean>;
  readonly failed: Signal<boolean>;
  readonly hasMore: Signal<boolean>;
  /** Loads the next part, or tries again the one that failed. */
  more(): void;
  /** Starts anew from the first part; what is loaded stays until it is there. */
  reload(): void;
}

/**
 * Called where `inject` may be.
 *
 * @param load - gives a part by its number, from 0
 * @param reset - what the whole list depends on, such as the language; once it changes, the list starts anew
 */
export function endlessList<T>(
  load: (page: number) => Observable<ApiPaginatedResponse<T>>,
  reset: () => unknown = () => null,
): EndlessList<T> {
  const page = linkedSignal({ source: reset, computation: () => 0 });
  const resource = rxResource({
    params: () => ({ page: page(), reset: reset() }),
    stream: ({ params }) => load(params.page).pipe(map(part => ({ ...part, page: params.page }))),
  });
  const part = computed(() => (resource.hasValue() ? resource.value() : undefined));
  const loaded = linkedSignal<Part<T> | undefined, Loaded<T> | undefined>({
    source: part,
    computation: (next, previous) => {
      const before = previous?.value;
      if (!next) {
        return before;
      }
      const items = next.page === 0 ? next.items : [...(before?.items ?? []), ...next.items];
      return { items, hasMore: next.pagination.hasMore };
    },
  });
  return {
    items: computed(() => loaded()?.items),
    loading: resource.isLoading,
    failed: computed(() => resource.error() !== undefined),
    hasMore: computed(() => loaded()?.hasMore ?? true),
    more: () => (resource.error() ? resource.reload() : page.update(number => number + 1)),
    reload: () => (page() ? page.set(0) : resource.reload()),
  };
}

type Part<T> = ApiPaginatedResponse<T> & { readonly page: number };

interface Loaded<T> {
  readonly items: readonly T[];
  readonly hasMore: boolean;
}
