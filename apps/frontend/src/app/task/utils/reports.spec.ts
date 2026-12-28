import { describe, expect, it } from 'vitest';
import { Sprint, SprintStateEnum } from '../defs/sprint.defs';
import { idealLine, shares, velocityOf } from './reports';

function sprint(name: string, completedAt: string | null, completedPoints = 0): Sprint {
  return {
    id: name,
    project: { id: 'p1' },
    name,
    goal: null,
    start_date: null,
    end_date: null,
    state: completedAt ? SprintStateEnum.COMPLETED : SprintStateEnum.ACTIVE,
    committed_points: 10,
    outcome: completedAt
      ? { total_tasks: 3, completed_tasks: 2, total_points: 10, completed_points: completedPoints }
      : null,
    completed_at: completedAt,
    version: 0,
  };
}

describe('shares', () => {
  it('leaves out what is empty', () => {
    expect(
      shares(
        [
          { name: 'Open', value: 2 },
          { name: 'Done', value: 0 },
        ],
        'Others',
      ),
    ).toEqual([{ name: 'Open', value: 2 }]);
  });

  it('gathers the smallest parts when there are more than six', () => {
    const parts = [1, 9, 8, 7, 6, 5, 2].map(value => ({ name: String(value), value }));

    expect(shares(parts, 'Others').map(({ name, value }) => [name, value])).toEqual([
      ['9', 9],
      ['8', 8],
      ['7', 7],
      ['6', 6],
      ['5', 5],
      ['Others', 3],
    ]);
  });
});

describe('idealLine', () => {
  it('goes evenly from everything to nothing', () => {
    expect(idealLine(10, 5)).toEqual([10, 7.5, 5, 2.5, 0]);
  });

  it('is empty for a sprint without days', () => {
    expect(idealLine(10, 0)).toEqual([]);
  });
});

describe('velocityOf', () => {
  it('takes only the sprints that have ended, the oldest first', () => {
    const sprints = [sprint('Third', null), sprint('Second', '2026-12-14', 8), sprint('First', '2026-12-01', 5)];

    expect(velocityOf(sprints, true)).toEqual([
      { name: 'First', committed: 10, completed: 5 },
      { name: 'Second', committed: 10, completed: 8 },
    ]);
    expect(velocityOf(sprints, false)[0]).toEqual({ name: 'First', committed: 3, completed: 2 });
  });
});
