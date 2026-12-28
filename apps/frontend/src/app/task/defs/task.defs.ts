import { ApiPaginatedResponse } from '../../shared/defs/api-response.defs';
import { CommentVisibilityEnum } from '../../shared/enums/comment-visibility.enum';
import { TaskPriorityEnum } from '../../shared/enums/task-priority.enum';
import { TaskTypeEnum } from '../../shared/enums/task-type.enum';
import { Sprint } from './sprint.defs';
import { ObjectReference } from '../../shared/utils/object-reference';

/** How a task stands in the plan of its project; `null` where it was not planned. An epic has no epic or sprint. */
export type TaskPlan = {
  type: TaskTypeEnum;
  epic: ObjectReference | null;
  sprint: ObjectReference | null;
  story_points: number | null;
  estimated_duration: string | null;
  due_date: string | null;
};

/** Another task, where only its name is shown. */
export type TaskReference = {
  id: string;
  number: number;
  name: string;
  type: TaskTypeEnum;
  completed: boolean;
};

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

export type TaskUserView = {
  id: string;
  display_name: string;
  avatar: ObjectReference | null;
};

export type TaskCategoryView = {
  id: string;
  name: string;
  /** The language the name is in, which is another one than the page's where nobody wrote it in that. */
  language: string;
  color: string;
};

export type TaskStatusView = {
  id: string;
  name: string;
  /** The language the name is in, as in `TaskCategoryView`. */
  language: string;
  color: string;
};

export type TaskListItem = {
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
};

/** A task of the signed-in person, from any project. */
export type AssignedTask = {
  task: TaskReference;
  project: { id: string; name: string };
  priority: TaskPriorityEnum;
  due_date: string | null;
  status: TaskStatusView | null;
};

export enum TaskLinkTypeEnum {
  BLOCKS = 'BLOCKS',
  DUPLICATES = 'DUPLICATES',
  RELATES_TO = 'RELATES_TO',
}

export type TaskLink = {
  id: string;
  type: TaskLinkTypeEnum;
  /** Whether the task shown is the one that blocks or duplicates, rather than the other. */
  outward: boolean;
  task: TaskReference;
};

export type TaskDetails = {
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
};

export type WorkLogEntry = {
  id: string;
  task: ObjectReference;
  author: TaskUserView;
  /** Of ISO 8601, such as `PT1H30M`. */
  duration: string;
  work_date: string;
  description: string | null;
  hidden: boolean;
  created_at: string;
  updated_at: string;
  version: number | null;
};

export type WorkLogPayload = {
  /** Of ISO 8601, such as `PT1H30M`. */
  duration: string;
  work_date: string;
  description: string | null;
  hidden: boolean;
};

export type TaskComment = {
  id: string;
  task: ObjectReference;
  author: TaskUserView;
  content: string;
  attachments: ObjectReference[];
  visibility: CommentVisibilityEnum;
  created_at: string;
  updated_at: string;
  version: number | null;
};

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

export type CommentPayload = {
  content: string;
  attachments: ObjectReference[];
  visibility: CommentVisibilityEnum;
};

export enum TaskSortFieldEnum {
  CREATED_AT = 'created_at',
  UPDATED_AT = 'updated_at',
  PRIORITY = 'priority',
  NAME = 'name',
  RANK = 'rank',
  DUE_DATE = 'due_date',
}

export type GetAllTasksSearchParams = {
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
};

export type WorkLogVisibility = 'ALL' | 'HIDDEN' | 'VISIBLE';

export type WorkLogPage = {
  entries: ApiPaginatedResponse<WorkLogEntry>;
  total_duration: string;
};

/** Where a task was put: its status and sprint, and the task it stands before, or `null` at the end. */
export type TaskPlacement = {
  status: ObjectReference | null;
  sprint: ObjectReference | null;
  before: ObjectReference | null;
};
