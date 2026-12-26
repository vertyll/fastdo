import { computed, linkedSignal, Signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';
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
 * @param load - gives the part that follows as many entries as it is told
 * @param reset - what the whole list depends on, such as the language; once it changes, the list starts anew
 */
export function endlessList<T>(
  load: (offset: number) => Observable<ApiPaginatedResponse<T>>,
  reset: () => unknown = () => null,
): EndlessList<T> {
  const offset = linkedSignal({ source: reset, computation: () => 0 });
  const resource = rxResource({
    params: () => ({ offset: offset(), reset: reset() }),
    stream: ({ params }) => load(params.offset),
  });
  const part = computed(() => (resource.hasValue() ? resource.value() : undefined));
  const loaded = linkedSignal<ApiPaginatedResponse<T> | undefined, Loaded<T> | undefined>({
    source: part,
    computation: (next, previous) => {
      const before = previous?.value;
      if (!next) {
        return before;
      }
      const { offset: skipped, total } = next.pagination;
      const items = skipped === 0 ? next.items : [...(before?.items ?? []).slice(0, skipped), ...next.items];
      return { items, hasMore: next.items.length > 0 && items.length < total };
    },
  });
  return {
    items: computed(() => loaded()?.items),
    loading: resource.isLoading,
    failed: computed(() => resource.error() !== undefined),
    hasMore: computed(() => loaded()?.hasMore ?? true),
    more: () => (resource.error() ? resource.reload() : offset.set(loaded()?.items.length ?? 0)),
    reload: () => (offset() ? offset.set(0) : resource.reload()),
  };
}

interface Loaded<T> {
  readonly items: readonly T[];
  readonly hasMore: boolean;
}
