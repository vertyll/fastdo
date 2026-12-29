import { TaskReference } from './task-view';

export enum TaskLinkTypeEnum {
  BLOCKS = 'BLOCKS',
  DUPLICATES = 'DUPLICATES',
  RELATES_TO = 'RELATES_TO',
}

export interface TaskLink {
  id: string;
  type: TaskLinkTypeEnum;
  /** Whether the task shown is the one that blocks or duplicates, rather than the other. */
  outward: boolean;
  task: TaskReference;
}
