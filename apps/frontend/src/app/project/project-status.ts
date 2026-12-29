import { ObjectReference } from '../shared/utils/object-reference';
import { Translation } from './project-translation';

/** How far along a task with a status is: a status in `DONE` completes it. */
export enum StatusStageEnum {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
}

export interface ProjectStatus {
  id: string;
  project: ObjectReference;
  name: string;
  language: string;
  color: string;
  is_active: boolean;
  version: number | null;
  stage: StatusStageEnum;
  position: number;
}

export type ProjectStatusDraft = ProjectStatus & { translations: Translation[] };
