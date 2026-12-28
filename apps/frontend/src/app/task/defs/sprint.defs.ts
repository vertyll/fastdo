import { ObjectReference } from '../../shared/utils/object-reference';

export enum SprintStateEnum {
  PLANNED = 'PLANNED',
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
}

/** What a sprint ended with. */
export type SprintOutcome = {
  total_tasks: number;
  completed_tasks: number;
  total_points: number;
  completed_points: number;
};

export type Sprint = {
  id: string;
  project: ObjectReference;
  name: string;
  goal: string | null;
  start_date: string | null;
  end_date: string | null;
  state: SprintStateEnum;
  /** The story points in the sprint when it started. */
  committed_points: number | null;
  outcome: SprintOutcome | null;
  completed_at: string | null;
  version: number | null;
};

export type SprintPayload = {
  name: string;
  goal: string | null;
  start_date: string | null;
  end_date: string | null;
};

export type BurndownDay = {
  date: string;
  /** `null` for a day still ahead. */
  remaining_points: number | null;
  remaining_tasks: number | null;
};

export type Burndown = {
  sprint: Sprint;
  total_points: number;
  total_tasks: number;
  days: BurndownDay[];
};
