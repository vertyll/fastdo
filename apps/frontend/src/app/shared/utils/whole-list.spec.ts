import { Observable, of } from 'rxjs';
import { ApiPaginatedResponse } from '../defs/api-response.defs';
import { wholeList } from './whole-list';

const LIMIT = 100;

function pageOf(total: number, link: string): ApiPaginatedResponse<number> {
  const start = Number(link);
  const end = Math.min(total, start + LIMIT);
  const items = Array.from({ length: end - start }, (_, index) => start + index);
  return { items, total, self: link, first: '0', next: end < total ? String(end) : undefined, last: '' };
}

describe('wholeList', () => {
  const load = (most: number, total: number): { seen: ReturnType<typeof vi.fn>; follow: ReturnType<typeof vi.fn> } => {
    const follow = vi.fn((link: string): Observable<ApiPaginatedResponse<number>> => of(pageOf(total, link)));
    const seen = vi.fn();
    wholeList(most, of(pageOf(total, '0')), follow).subscribe(seen);
    return { seen, follow };
  };

  it('asks once for a list that fits on one page', () => {
    const { seen, follow } = load(500, 3);

    expect(follow).not.toHaveBeenCalled();
    expect(seen).toHaveBeenCalledWith({ items: [0, 1, 2], cut: false });
  });

  it('follows the links to the end', () => {
    const { seen, follow } = load(500, 230);

    expect(follow.mock.calls).toEqual([['100'], ['200']]);
    expect(seen).toHaveBeenCalledWith({ items: Array.from({ length: 230 }, (_, index) => index), cut: false });
  });

  it('stops at the most it was told, and says so', () => {
    const { seen, follow } = load(150, 900);

    expect(follow).toHaveBeenCalledTimes(1);
    expect(seen.mock.calls[0][0].items).toHaveLength(150);
    expect(seen.mock.calls[0][0].cut).toBe(true);
  });
});
