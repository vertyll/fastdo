import { EstimationUnitEnum } from '../../project/defs/project.defs';
import { minutesOf } from '../../shared/utils/duration';
import { TaskListItem } from '../defs/task.defs';

/** How much a task is thought to take, in points or in minutes as its project estimates; `null` where nobody said. */
export function estimateOf(
  task: Pick<TaskListItem, 'story_points' | 'estimated_duration'>,
  unit: EstimationUnitEnum,
): number | null {
  if (unit === EstimationUnitEnum.STORY_POINTS) {
    return task.story_points;
  }
  return task.estimated_duration === null ? null : minutesOf(task.estimated_duration);
}

export function estimatesOf(tasks: readonly TaskListItem[], unit: EstimationUnitEnum): number {
  return tasks.reduce((sum, task) => sum + (estimateOf(task, unit) ?? 0), 0);
}
