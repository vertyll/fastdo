import { Observable, of } from 'rxjs';
import { ApiPaginatedResponse } from '../defs/api-response.defs';
import { wholeList } from './whole-list';

function partOf(total: number, offset: number, limit: number): Observable<ApiPaginatedResponse<number>> {
  const items = Array.from({ length: Math.max(0, Math.min(limit, total - offset)) }, (_, index) => offset + index);
  return of({ items, pagination: { total, offset, limit } });
}

describe('wholeList', () => {
  it('asks once for a list that fits in one part', () => {
    const part = vi.fn((offset: number, limit: number) => partOf(3, offset, limit));
    const seen = vi.fn();
    wholeList(500, part).subscribe(seen);

    expect(part).toHaveBeenCalledTimes(1);
    expect(seen).toHaveBeenCalledWith({ items: [0, 1, 2], cut: false });
  });

  it('puts the parts together in their order', () => {
    const seen = vi.fn();
    wholeList(500, (offset, limit) => partOf(230, offset, limit)).subscribe(seen);

    expect(seen).toHaveBeenCalledWith({ items: Array.from({ length: 230 }, (_, index) => index), cut: false });
  });

  it('stops at the most it was told, and says so', () => {
    const part = vi.fn((offset: number, limit: number) => partOf(900, offset, limit));
    const seen = vi.fn();
    wholeList(150, part).subscribe(seen);

    expect(part.mock.calls).toEqual([
      [0, 100],
      [100, 50],
    ]);
    expect(seen.mock.calls[0][0].items).toHaveLength(150);
    expect(seen.mock.calls[0][0].cut).toBe(true);
  });
});
