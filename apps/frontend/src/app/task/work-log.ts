import { ApiPaginatedResponse } from '../shared/api-response';
import { ObjectReference } from '../shared/utils/object-reference';
import { TaskUserView } from './task-view';

export interface WorkLogEntry {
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
}

export interface WorkLogPayload {
  /** Of ISO 8601, such as `PT1H30M`. */
  duration: string;
  work_date: string;
  description: string | null;
  hidden: boolean;
}

export type WorkLogVisibility = 'ALL' | 'HIDDEN' | 'VISIBLE';

export interface WorkLogPage {
  entries: ApiPaginatedResponse<WorkLogEntry>;
  total_duration: string;
}
