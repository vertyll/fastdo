import { describe, expect, it } from 'vitest';
import { EstimationUnitEnum } from '../../project/defs/project.defs';
import { TaskPriorityEnum } from '../../shared/enums/task-priority.enum';
import { TaskTypeEnum } from '../../shared/enums/task-type.enum';
import { TaskListItem } from '../defs/task.defs';
import { groupTasks, placeTask, taskAfter } from './board';
import { estimatesOf } from './estimates';
import { fitsFilters, WITHOUT } from './task-filters';

function task(id: string, changes: Partial<TaskListItem> = {}): TaskListItem {
  return {
    id,
    project: { id: 'p1' },
    number: 1,
    name: `Task ${id}`,
    priority: TaskPriorityEnum.MEDIUM,
    type: TaskTypeEnum.TASK,
    epic: null,
    sprint: null,
    story_points: null,
    estimated_duration: null,
    due_date: null,
    status: null,
    categories: [],
    assignees: [],
    completed_at: null,
    comment_count: 0,
    worked_duration: 'PT0S',
    created_at: '2026-12-01T00:00:00Z',
    updated_at: '2026-12-01T00:00:00Z',
    version: 0,
    ...changes,
  };
}

const [a, b, c] = ['a', 'b', 'c'].map(id => task(id));

describe('groupTasks', () => {
  it('keeps the order in each list, and an empty one for a key nobody has', () => {
    const status = { id: 'open', name: 'Open', language: 'en', color: '#3b82f6' };
    const tasks = [task('1', { status }), task('2'), task('3', { status })];
    const groups = groupTasks(tasks, ['open', 'done'], ({ status }) => status?.id ?? '');

    expect(groups['open'].map(({ id }) => id)).toEqual(['1', '3']);
    expect(groups['done']).toEqual([]);
    expect(groups[''].map(({ id }) => id)).toEqual(['2']);
  });
});

describe('taskAfter', () => {
  const moved = task('moved');

  it('does not count the task itself where it was in the list already', () => {
    expect(taskAfter(a, { all: [a, b, c], seen: [a, b, c] }, 1)).toBe(c);
  });

  it('is the task at the place it was put in', () => {
    expect(taskAfter(moved, { all: [a, b, c], seen: [a, b, c] }, 1)).toBe(b);
  });

  it('is none at the end', () => {
    expect(taskAfter(moved, { all: [a, b], seen: [a, b] }, 2)).toBeNull();
  });

  it('is the hidden task that follows the last one seen', () => {
    expect(taskAfter(moved, { all: [a, b, c], seen: [a] }, 1)).toBe(b);
  });

  it('is the first task when a filter hides the whole list', () => {
    expect(taskAfter(moved, { all: [a, b], seen: [] }, 0)).toBe(a);
  });
});

describe('placeTask', () => {
  it('puts a task before another', () => {
    expect(placeTask([a, b, c], c, a)).toEqual([c, a, b]);
  });

  it('puts a task at the end', () => {
    expect(placeTask([a, b, c], a, null)).toEqual([b, c, a]);
  });
});

describe('estimatesOf', () => {
  it('counts a task without an estimate as nothing', () => {
    const tasks = [
      task('1', { story_points: 3 }),
      task('2', { estimated_duration: 'PT1H30M' }),
      task('3', { story_points: 5 }),
    ];

    expect(estimatesOf(tasks, EstimationUnitEnum.STORY_POINTS)).toBe(8);
    expect(estimatesOf(tasks, EstimationUnitEnum.TIME)).toBe(90);
  });
});

describe('fitsFilters', () => {
  const none = { query: '', assignees: [], epics: [], types: [], priorities: [], categories: [], overdue: false };

  it('lets everything through when nothing is chosen', () => {
    expect(fitsFilters(a, none)).toBe(true);
  });

  it('finds a task by a part of its name, or by its number', () => {
    const poster = task('1', { name: 'Print the poster', number: 12 });

    expect(fitsFilters(poster, { ...none, query: ' POSTER ' })).toBe(true);
    expect(fitsFilters(poster, { ...none, query: '#12' })).toBe(true);
    expect(fitsFilters(poster, { ...none, query: '#1' })).toBe(false);
  });

  it('finds the tasks nobody has', () => {
    const taken = task('1', { assignees: [{ id: 'u1', display_name: 'Ada', avatar: null }] });

    expect(fitsFilters(a, { ...none, assignees: [WITHOUT] })).toBe(true);
    expect(fitsFilters(taken, { ...none, assignees: [WITHOUT] })).toBe(false);
    expect(fitsFilters(taken, { ...none, assignees: [WITHOUT, 'u1'] })).toBe(true);
  });
  it('narrows by priority and category', () => {
    const urgent = task('1', { priority: TaskPriorityEnum.HIGH });

    expect(fitsFilters(urgent, { ...none, priorities: [TaskPriorityEnum.HIGH] })).toBe(true);
    expect(fitsFilters(urgent, { ...none, priorities: [TaskPriorityEnum.LOW] })).toBe(false);
    expect(fitsFilters(urgent, { ...none, categories: ['c1'] })).toBe(false);
  });

  it('finds what is late', () => {
    const late = { ...none, overdue: true };

    expect(fitsFilters(task('1', { due_date: '2000-01-01' }), late)).toBe(true);
    expect(fitsFilters(task('2'), late)).toBe(false);
  });
});
