import { EstimationUnitEnum } from '../../project/defs/project.defs';
import { TaskListItem } from '../defs/task.defs';

/** How much a task is thought to take, in what its project estimates in; `null` where nobody said. */
export function estimateOf(
  task: Pick<TaskListItem, 'storyPoints' | 'estimateMinutes'>,
  unit: EstimationUnitEnum,
): number | null {
  return unit === EstimationUnitEnum.TIME ? task.estimateMinutes : task.storyPoints;
}

export function estimatesOf(tasks: readonly TaskListItem[], unit: EstimationUnitEnum): number {
  return tasks.reduce((sum, task) => sum + (estimateOf(task, unit) ?? 0), 0);
}
