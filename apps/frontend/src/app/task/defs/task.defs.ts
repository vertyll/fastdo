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
  storyPoints: number | null;
  estimateMinutes: number | null;
  dueDate: string | null;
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
  workedMinutes: number;
  status: ObjectReference | null;
  categories: ObjectReference[];
  assignees: ObjectReference[];
  accessRole: ObjectReference | null;
  attachments: ObjectReference[];
  createdBy: ObjectReference;
  isActive: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  version: number | null;
};

export type TaskUserView = {
  id: string;
  displayName: string;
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
  storyPoints: number | null;
  estimateMinutes: number | null;
  dueDate: string | null;
  status: TaskStatusView | null;
  categories: TaskCategoryView[];
  assignees: TaskUserView[];
  completedAt: string | null;
  commentCount: number;
  workedMinutes: number;
  createdAt: string;
  updatedAt: string;
  version: number | null;
};

/** A task of the signed-in person, from any project. */
export type AssignedTask = {
  task: TaskReference;
  project: { id: string; name: string };
  priority: TaskPriorityEnum;
  dueDate: string | null;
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
  createdBy: TaskUserView | null;
  comments: TaskComment[];
  permissions: string[];
  hiddenWorkLogEnabled: boolean;
};

export type WorkLogEntry = {
  id: string;
  task: ObjectReference;
  author: TaskUserView;
  minutes: number;
  workedOn: string;
  description: string | null;
  hidden: boolean;
  createdAt: string;
  updatedAt: string;
  version: number | null;
};

export type WorkLogPayload = {
  minutes: number;
  workedOn: string;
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
  createdAt: string;
  updatedAt: string;
  version: number | null;
};

export type CreateTaskPayload = Partial<TaskPlan> & {
  name: string;
  description?: string | null;
  priority: TaskPriorityEnum;
  status?: ObjectReference | null;
  categories?: ObjectReference[];
  assignees?: ObjectReference[];
  accessRole?: ObjectReference | null;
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
  CREATED_AT = 'CREATED_AT',
  UPDATED_AT = 'UPDATED_AT',
  PRIORITY = 'PRIORITY',
  NAME = 'NAME',
  RANK = 'RANK',
  DUE_DATE = 'DUE_DATE',
}

export type GetAllTasksSearchParams = {
  searchTerm?: string;
  statusId?: string;
  categoryId?: string;
  assigneeId?: string;
  priority?: TaskPriorityEnum;
  type?: TaskTypeEnum;
  epicId?: string;
  sprintId?: string;
  /** Only tasks in no sprint. */
  unplanned?: boolean;
  /** Leaves out tasks completed before this moment. */
  completedSince?: string;
  onlyActive?: boolean;
  sortBy?: TaskSortFieldEnum;
  sortDescending?: boolean;
  page?: number;
  size?: number;
};

export type WorkLogVisibility = 'ALL' | 'HIDDEN' | 'VISIBLE';

export type WorkLogPage = {
  entries: ApiPaginatedResponse<WorkLogEntry>;
  totalMinutes: number;
};

/** Where a task was put: its status and sprint, and the task it stands before, or `null` at the end. */
export type TaskPlacement = {
  status: ObjectReference | null;
  sprint: ObjectReference | null;
  before: ObjectReference | null;
};
