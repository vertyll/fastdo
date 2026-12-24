import { DestroyRef, inject, Injectable, linkedSignal, Signal, signal } from '@angular/core';

/** What a page can load anew, such as the resource of a list. */
export interface Refreshable {
  readonly isLoading: Signal<boolean>;
  reload(): unknown;
}

/** What the open page can load anew, for the pull and the button of the layout. */
@Injectable({ providedIn: 'root' })
export class PageRefresh {
  private readonly open = signal<Refreshable | undefined>(undefined);

  private readonly asked = linkedSignal<{ page?: Refreshable; loading: boolean }, boolean>({
    source: () => ({ page: this.open(), loading: this.open()?.isLoading() ?? false }),
    computation: ({ page, loading }, before) => !!before?.value && loading && page === before.source.page,
  });

  public readonly page = this.open.asReadonly();

  /** Whether the page is loaded anew; not while it loads for the first time, or for other filters. */
  public readonly refreshing = this.asked.asReadonly();

  public offer(page: Refreshable): void {
    this.open.set(page);
  }

  public refresh(): void {
    this.asked.set(true);
    this.open()?.reload();
  }

  /** The next page may have offered its own already. */
  public withdraw(page: Refreshable): void {
    this.open.update(current => (current === page ? undefined : current));
  }
}

/** Lets the layout load the page anew while it is open; called where the page is made. */
export function refreshable(page: Refreshable): void {
  const refresh = inject(PageRefresh);
  refresh.offer(page);
  inject(DestroyRef).onDestroy(() => refresh.withdraw(page));
}
