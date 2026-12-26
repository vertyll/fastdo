import { PaginationMeta } from '../../shared/defs/api-response.defs';
import { TaskPriorityEnum } from '../../shared/enums/task-priority.enum';
import { TaskTypeEnum } from '../../shared/enums/task-type.enum';
import { TaskReference, TaskStatusView, TaskUserView, WorkLogEntry } from './task.defs';

export type EpicProgress = {
  epic: TaskReference;
  due_date: string | null;
  tasks: number;
  completed_tasks: number;
  points: number;
  completed_points: number;
};

export type ProjectSummary = {
  total: number;
  completed: number;
  overdue: number;
  total_points: number;
  completed_points: number;
  estimate_minutes: number;
  worked_minutes: number;
  by_status: { status: TaskStatusView | null; tasks: number }[];
  by_priority: Partial<Record<TaskPriorityEnum, number>>;
  by_type: Partial<Record<TaskTypeEnum, number>>;
  by_assignee: { user: TaskUserView | null; open_tasks: number; open_points: number }[];
  epics: EpicProgress[];
  weeks: { starts_on: string; created: number; completed: number }[];
};

export type ProjectWorkLog = {
  entries: { items: { task: TaskReference; entry: WorkLogEntry }[]; pagination: PaginationMeta };
  total_minutes: number;
  days: { author: TaskUserView; worked_on: string; minutes: number }[];
};

export type ProjectWorkLogParams = {
  from: string;
  to: string;
  author_id?: string;
  offset: number;
  limit: number;
};
