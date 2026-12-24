import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PageRefresh, Refreshable } from './page-refresh';

const page = (): Refreshable => ({ isLoading: signal(false), reload: () => true });

describe('PageRefresh', () => {
  it('forgets a page that is left, and keeps the one opened in its place', () => {
    const refresh = TestBed.inject(PageRefresh);
    const [list, dashboard] = [page(), page()];

    refresh.offer(list);
    refresh.offer(dashboard);
    refresh.withdraw(list);
    expect(refresh.page()).toBe(dashboard);

    refresh.withdraw(dashboard);
    expect(refresh.page()).toBeUndefined();
  });

  it('refreshes from when it is asked to until the page is there, and not while a page loads by itself', () => {
    const refresh = TestBed.inject(PageRefresh);
    const isLoading = signal(true);
    refresh.offer({ isLoading, reload: () => isLoading.set(true) });
    expect(refresh.refreshing()).toBe(false);

    isLoading.set(false);
    expect(refresh.refreshing()).toBe(false);
    refresh.refresh();
    expect(refresh.refreshing()).toBe(true);

    isLoading.set(false);
    expect(refresh.refreshing()).toBe(false);
    isLoading.set(true);
    expect(refresh.refreshing()).toBe(false);
  });
});
