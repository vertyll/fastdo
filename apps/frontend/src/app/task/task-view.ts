import { TaskTypeEnum } from '../shared/task-type';
import { ObjectReference } from '../shared/utils/object-reference';

/** Another task, where only its name is shown. */
export interface TaskReference {
  id: string;
  number: number;
  name: string;
  type: TaskTypeEnum;
  completed: boolean;
}

export interface TaskUserView {
  id: string;
  display_name: string;
  avatar: ObjectReference | null;
}

export interface TaskCategoryView {
  id: string;
  name: string;
  /** The language the name is in, which is another one than the page's where nobody wrote it in that. */
  language: string;
  color: string;
}

export interface TaskStatusView {
  id: string;
  name: string;
  /** The language the name is in, as in `TaskCategoryView`. */
  language: string;
  color: string;
}
