import { PaginationMeta } from '../../shared/defs/api-response.defs';
import { TaskPriorityEnum } from '../../shared/enums/task-priority.enum';
import { TaskTypeEnum } from '../../shared/enums/task-type.enum';
import { TaskReference, TaskUserView, WorkLogEntry } from './task.defs';

export type EpicProgress = {
  epic: TaskReference;
  dueDate: string | null;
  tasks: number;
  completedTasks: number;
  points: number;
  completedPoints: number;
};

export type ProjectSummary = {
  total: number;
  completed: number;
  overdue: number;
  totalPoints: number;
  completedPoints: number;
  estimateMinutes: number;
  workedMinutes: number;
  byStatus: { statusId: string | null; name: string | null; color: string | null; tasks: number }[];
  byPriority: Partial<Record<TaskPriorityEnum, number>>;
  byType: Partial<Record<TaskTypeEnum, number>>;
  byAssignee: { user: TaskUserView | null; openTasks: number; openPoints: number }[];
  epics: EpicProgress[];
  weeks: { startsOn: string; created: number; completed: number }[];
};

export type ProjectWorkLog = {
  entries: { items: { task: TaskReference; entry: WorkLogEntry }[]; pagination: PaginationMeta };
  totalMinutes: number;
  days: { author: TaskUserView; workedOn: string; minutes: number }[];
};

export type ProjectWorkLogParams = {
  from: string;
  to: string;
  authorId?: string;
  page: number;
  size: number;
};
