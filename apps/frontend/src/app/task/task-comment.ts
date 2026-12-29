import { CommentVisibilityEnum } from '../shared/comment-visibility';
import { ObjectReference } from '../shared/utils/object-reference';
import { TaskUserView } from './task-view';

export interface TaskComment {
  id: string;
  task: ObjectReference;
  author: TaskUserView;
  content: string;
  attachments: ObjectReference[];
  visibility: CommentVisibilityEnum;
  created_at: string;
  updated_at: string;
  version: number | null;
}

export interface CommentPayload {
  content: string;
  attachments: ObjectReference[];
  visibility: CommentVisibilityEnum;
}
