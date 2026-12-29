import { TaskPriorityEnum } from '../shared/task-priority';
import { TaskTypeEnum } from '../shared/task-type';
import { ObjectReference } from '../shared/utils/object-reference';
import { Sprint } from './sprint';
import { TaskComment } from './task-comment';
import { TaskLink } from './task-link';
import { TaskCategoryView, TaskReference, TaskStatusView, TaskUserView } from './task-view';

/** How a task stands in the plan of its project; `null` where it was not planned. An epic has no epic or sprint. */
export interface TaskPlan {
  type: TaskTypeEnum;
  epic: ObjectReference | null;
  sprint: ObjectReference | null;
  story_points: number | null;
  estimated_duration: string | null;
  due_date: string | null;
}

export type Task = TaskPlan & {
  id: string;
  project: ObjectReference;
  number: number;
  name: string;
  description: string | null;
  priority: TaskPriorityEnum;
  worked_duration: string;
  status: ObjectReference | null;
  categories: ObjectReference[];
  assignees: ObjectReference[];
  access_role: ObjectReference | null;
  attachments: ObjectReference[];
  created_by: ObjectReference;
  is_active: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  version: number | null;
};

export interface TaskListItem {
  id: string;
  project: ObjectReference;
  number: number;
  name: string;
  priority: TaskPriorityEnum;
  type: TaskTypeEnum;
  epic: TaskReference | null;
  sprint: ObjectReference | null;
  story_points: number | null;
  estimated_duration: string | null;
  due_date: string | null;
  status: TaskStatusView | null;
  categories: TaskCategoryView[];
  assignees: TaskUserView[];
  completed_at: string | null;
  comment_count: number;
  worked_duration: string;
  created_at: string;
  updated_at: string;
  version: number | null;
}

/** A task of the signed-in person, from any project. */
export interface AssignedTask {
  task: TaskReference;
  project: { id: string; name: string };
  priority: TaskPriorityEnum;
  due_date: string | null;
  status: TaskStatusView | null;
}

export interface TaskDetails {
  task: Task;
  status: TaskStatusView | null;
  epic: TaskReference | null;
  sprint: Sprint | null;
  links: TaskLink[];
  categories: TaskCategoryView[];
  assignees: TaskUserView[];
  created_by: TaskUserView | null;
  comments: TaskComment[];
  permissions: string[];
  hidden_work_log_enabled: boolean;
}

export type CreateTaskPayload = Partial<TaskPlan> & {
  name: string;
  description?: string | null;
  priority: TaskPriorityEnum;
  status?: ObjectReference | null;
  categories?: ObjectReference[];
  assignees?: ObjectReference[];
  access_role?: ObjectReference | null;
  attachments?: ObjectReference[];
};

// Mirrors the back-end, which models UpdateTaskRequest separately from CreateTaskRequest.
export type UpdateTaskPayload = CreateTaskPayload; // NOSONAR

export enum TaskSortFieldEnum {
  CREATED_AT = 'created_at',
  UPDATED_AT = 'updated_at',
  PRIORITY = 'priority',
  NAME = 'name',
  RANK = 'rank',
  DUE_DATE = 'due_date',
}

export interface GetAllTasksSearchParams {
  q?: string;
  status_id?: string;
  category_id?: string;
  assignee_id?: string;
  priority?: TaskPriorityEnum;
  type?: TaskTypeEnum;
  epic_id?: string;
  sprint_id?: string;
  /** Only tasks in no sprint. */
  unplanned?: boolean;
  /** Leaves out tasks completed before this moment. */
  completed_since?: string;
  only_active?: boolean;
  /** The fields to sort by, separated by commas; `-` before one goes from the last to the first. */
  sort?: string;
  cursor?: string;
  limit?: number;
}

/** Where a task was put: its status and sprint, and the task it stands before, or `null` at the end. */
export interface TaskPlacement {
  status: ObjectReference | null;
  sprint: ObjectReference | null;
  before: ObjectReference | null;
}
