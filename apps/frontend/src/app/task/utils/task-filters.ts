import { computed, Signal, WritableSignal } from '@angular/core';
import { queryListSignal, querySignal } from '@vertyll/ui/router';
import { today } from '@vertyll/ui/utilities';
import { TaskListItem } from '../defs/task.defs';
import { isOverdue } from './task-looks';

/** The value that stands for tasks nobody has, or without an epic. */
export const WITHOUT = 'none';

/** The value of a filter that is only on or off. */
export const YES = 'yes';

/** What the tasks of a board or a backlog are narrowed by, kept in the address. */
export interface TaskFilters {
  readonly query: WritableSignal<string>;
  readonly assignees: WritableSignal<readonly string[]>;
  readonly epics: WritableSignal<readonly string[]>;
  readonly types: WritableSignal<readonly string[]>;
  readonly priorities: WritableSignal<readonly string[]>;
  readonly categories: WritableSignal<readonly string[]>;
  readonly overdue: WritableSignal<string>;
  readonly narrowed: Signal<boolean>;
  readonly fits: Signal<(task: TaskListItem) => boolean>;
  clear(): void;
}

/** Called where `inject` may be. */
export function taskFilters(): TaskFilters {
  const query = querySignal('find', { replaceUrl: true });
  const assignees = queryListSignal('assignee');
  const epics = queryListSignal('epic');
  const types = queryListSignal('type');
  const priorities = queryListSignal('priority');
  const categories = queryListSignal('category');
  const overdue = querySignal('overdue', { isValid: value => value === YES });
  const lists = [assignees, epics, types, priorities, categories];
  return {
    query,
    assignees,
    epics,
    types,
    priorities,
    categories,
    overdue,
    narrowed: computed(() => !!query() || !!overdue() || lists.some(chosen => chosen().length > 0)),
    fits: computed(() => {
      const chosen = {
        query: query(),
        assignees: assignees(),
        epics: epics(),
        types: types(),
        priorities: priorities(),
        categories: categories(),
        overdue: !!overdue(),
      };
      return task => fitsFilters(task, chosen);
    }),
    clear: () => {
      query.set('');
      overdue.set('');
      lists.forEach(chosen => chosen.set([]));
    },
  };
}

export interface ChosenFilters {
  readonly query: string;
  readonly assignees: readonly string[];
  readonly epics: readonly string[];
  readonly types: readonly string[];
  readonly priorities: readonly string[];
  readonly categories: readonly string[];
  /** Only what is late. */
  readonly overdue: boolean;
}

export function fitsFilters(task: TaskListItem, chosen: ChosenFilters): boolean {
  const text = chosen.query.trim().toLowerCase();
  const among = (wanted: readonly string[], values: readonly string[]): boolean =>
    wanted.length === 0 || (values.length ? values : [WITHOUT]).some(value => wanted.includes(value));
  return (
    (`#${task.number}` === text || task.name.toLowerCase().includes(text)) &&
    among(
      chosen.assignees,
      task.assignees.map(person => person.id),
    ) &&
    among(chosen.epics, task.epic ? [task.epic.id] : []) &&
    among(chosen.types, [task.type]) &&
    among(chosen.priorities, [task.priority]) &&
    among(
      chosen.categories,
      task.categories.map(({ id }) => id),
    ) &&
    (!chosen.overdue || isOverdue(task.dueDate, task.completedAt !== null, today()))
  );
}
