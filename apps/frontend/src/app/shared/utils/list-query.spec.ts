import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ApiPaginatedResponse } from '../defs/api-response.defs';
import { CursorPages, cursorPages, FIRST_PAGE, PagePlace } from './list-query';

const LIMIT = 10;
const LIST = 'https://api.example/people?limit=10';

function pageOf(links: { prev?: string; next?: string }, items = [1], total = 25): ApiPaginatedResponse<number> {
  const link = (cursor?: string): string | undefined => cursor && `${LIST}&cursor=${cursor}`;
  return { items, total, self: LIST, first: LIST, prev: link(links.prev), next: link(links.next), last: link('end')! };
}

describe('cursorPages', () => {
  const place = signal<PagePlace>(FIRST_PAGE);
  const shown = signal<ApiPaginatedResponse<number> | undefined>(undefined);
  let pages: CursorPages;

  beforeEach(() => {
    place.set(FIRST_PAGE);
    shown.set(pageOf({ next: 'b' }));
    pages = TestBed.runInInjectionContext(() =>
      cursorPages(
        shown,
        () => LIMIT,
        computed(() => place()),
        to => place.set(to),
      ),
    );
    TestBed.tick();
  });

  it('goes to the pages the links lead to', () => {
    expect(pages.params()).toEqual({ limit: LIMIT });
    pages.set(2);
    expect(pages.params()).toEqual({ limit: LIMIT, cursor: 'b' });

    shown.set(pageOf({ prev: 'a', next: 'c' }));
    pages.set(3);
    expect(place()).toEqual({ page: 3, cursor: 'c' });

    pages.set(1);
    expect(place()).toEqual(FIRST_PAGE);
    shown.set(pageOf({ next: 'b' }));
    pages.set(3);
    expect(place()).toEqual({ page: 3, cursor: 'end' });
  });

  it('numbers the first and the last page by their links', () => {
    place.set({ page: 2, cursor: 'x' });
    expect(pages.page()).toBe(1);

    shown.set(pageOf({ prev: 'a' }));
    expect(pages.page()).toBe(3);
  });

  it('leads from the page shown while another one loads', () => {
    expect(pages.page()).toBe(1);
    pages.set(2);
    shown.set(pageOf({ prev: 'a', next: 'c' }, [1], 85));
    expect(pages.page()).toBe(2);

    pages.set(9);
    expect(place()).toEqual({ page: 9, cursor: 'end' });
    expect(pages.page()).toBe(2);
    pages.set(pages.page() + 1);
    expect(place()).toEqual({ page: 3, cursor: 'c' });
  });

  it('leaves a page whose entries are all gone', () => {
    place.set({ page: 3, cursor: 'c' });
    shown.set(pageOf({ prev: 'end' }, [], 20));
    TestBed.tick();

    expect(place()).toEqual({ page: 2, cursor: 'end' });
  });
});
