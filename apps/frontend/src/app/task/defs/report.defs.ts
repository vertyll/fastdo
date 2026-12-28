import { ApiPaginatedResponse } from '../../shared/defs/api-response.defs';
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
  estimated_duration: string;
  worked_duration: string;
  by_status: { status: TaskStatusView | null; tasks: number }[];
  by_priority: Partial<Record<TaskPriorityEnum, number>>;
  by_type: Partial<Record<TaskTypeEnum, number>>;
  by_assignee: { user: TaskUserView | null; open_tasks: number; open_points: number }[];
  epics: EpicProgress[];
  weeks: { start_date: string; created: number; completed: number }[];
};

export type ProjectWorkLog = {
  entries: ApiPaginatedResponse<{ task: TaskReference; entry: WorkLogEntry }>;
  total_duration: string;
  days: { author: TaskUserView; work_date: string; duration: string }[];
};

export type ProjectWorkLogParams = {
  from: string;
  to: string;
  author_id?: string;
  limit?: number;
  cursor?: string;
};
