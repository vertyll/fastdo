import { ObjectReference } from '../../shared/utils/object-reference';

export enum SprintStateEnum {
  PLANNED = 'PLANNED',
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
}

/** What a sprint ended with. */
export type SprintOutcome = {
  totalTasks: number;
  completedTasks: number;
  totalPoints: number;
  completedPoints: number;
};

export type Sprint = {
  id: string;
  project: ObjectReference;
  name: string;
  goal: string | null;
  startsOn: string | null;
  endsOn: string | null;
  state: SprintStateEnum;
  /** The story points in the sprint when it started. */
  committedPoints: number | null;
  outcome: SprintOutcome | null;
  completedAt: string | null;
  version: number | null;
};

export type SprintPayload = {
  name: string;
  goal: string | null;
  startsOn: string | null;
  endsOn: string | null;
};

export type BurndownDay = {
  date: string;
  /** `null` for a day still ahead. */
  remainingPoints: number | null;
  remainingTasks: number | null;
};

export type Burndown = {
  sprint: Sprint;
  totalPoints: number;
  totalTasks: number;
  days: BurndownDay[];
};
