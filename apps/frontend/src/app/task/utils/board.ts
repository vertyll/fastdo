import { TaskListItem } from '../defs/task.defs';

/** The list of tasks without a status, or without a sprint, by the name its place in the page has. */
export const NONE = '';

/** The tasks of one list, and those of them the filters let through. */
export interface TaskGroup {
  readonly all: readonly TaskListItem[];
  readonly seen: readonly TaskListItem[];
}

/** Tasks in lists by a key, in the order they came; a key nobody has keeps its empty list. */
export function groupTasks(
  tasks: readonly TaskListItem[],
  keys: readonly string[],
  keyOf: (task: TaskListItem) => string,
): Record<string, readonly TaskListItem[]> {
  const groups: Record<string, TaskListItem[]> = Object.fromEntries(keys.map(key => [key, []]));
  for (const task of tasks) {
    const key = keyOf(task);
    groups[key] ??= [];
    groups[key].push(task);
  }
  return groups;
}

/**
 * The task another now stands before, or `null` when it is the last.
 *
 * A filter may hide tasks between those that are seen. Put after a task that is seen, a task goes right after it, and
 * before the hidden one that follows, rather than to the end.
 *
 * @param moved - the task that was put in the list
 * @param list - every task of that list, and those of them the person sees
 * @param index - where among those that are seen, without the task itself, it was put
 */
export function taskAfter(moved: TaskListItem, list: TaskGroup, index: number): TaskListItem | null {
  const [all, seen] = [list.all, list.seen].map(tasks => tasks.filter(({ id }) => id !== moved.id));
  if (index < seen.length) {
    return seen[index];
  }
  const previous = seen.at(-1);
  if (previous === undefined) {
    return all[0] ?? null;
  }
  return all[all.findIndex(({ id }) => id === previous.id) + 1] ?? null;
}

/** The tasks after one of them was changed and put before another, or at the end. */
export function placeTask(
  tasks: readonly TaskListItem[],
  moved: TaskListItem,
  before: TaskListItem | null,
): readonly TaskListItem[] {
  const others = tasks.filter(task => task.id !== moved.id);
  const at = before === null ? -1 : others.findIndex(task => task.id === before.id);
  return at === -1 ? [...others, moved] : [...others.slice(0, at), moved, ...others.slice(at)];
}
