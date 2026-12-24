import { UiBadgeTone } from '@vertyll/ui/badge';
import { TaskPriorityEnum } from '../../shared/enums/task-priority.enum';
import { TaskTypeEnum } from '../../shared/enums/task-type.enum';

export const PRIORITY_TONES: Record<TaskPriorityEnum, UiBadgeTone> = {
  [TaskPriorityEnum.LOW]: 'neutral',
  [TaskPriorityEnum.MEDIUM]: 'warning',
  [TaskPriorityEnum.HIGH]: 'danger',
};

export const TYPE_ICONS: Record<TaskTypeEnum, string> = {
  [TaskTypeEnum.TASK]: 'heroCheckCircle',
  [TaskTypeEnum.STORY]: 'heroBookmark',
  [TaskTypeEnum.BUG]: 'heroBugAnt',
  [TaskTypeEnum.EPIC]: 'heroBolt',
};

/** The types of the work itself; an epic only gathers it, and is on no board and in no backlog. */
export const WORK_TYPES: readonly TaskTypeEnum[] = [TaskTypeEnum.TASK, TaskTypeEnum.STORY, TaskTypeEnum.BUG];

/** Whether a task is late: its day has passed and it is not completed. */
export function isOverdue(dueDate: string | null, completed: boolean, today: string): boolean {
  return dueDate !== null && !completed && dueDate < today;
}
