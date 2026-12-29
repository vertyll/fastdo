import { ObjectReference } from '../shared/utils/object-reference';
import { ProjectCategory, ProjectCategoryDraft } from './project-category';
import { ProjectMember } from './project-member';
import { ProjectStatus, ProjectStatusDraft } from './project-status';
import { ProjectType } from './project-type';

/** What a project estimates its tasks in. */
export enum EstimationUnitEnum {
  STORY_POINTS = 'STORY_POINTS',
  TIME = 'TIME',
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  type: ObjectReference | null;
  icon: ObjectReference | null;
  owner: ObjectReference;
  created_at: string;
  updated_at: string;
  version: number | null;
  permissions: string[];
  hidden_work_log_enabled: boolean;
  work_log_description_required: boolean;
  estimation_unit: EstimationUnitEnum;
}

export interface ProjectListItem {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  icon: ObjectReference | null;
  type: ObjectReference | null;
  member_count: number;
  created_at: string;
  version: number | null;
  permissions: string[];
}

export interface ProjectDetails {
  project: Project;
  type: ProjectType | null;
  members: ProjectMember[];
  categories: ProjectCategory[];
  statuses: ProjectStatus[];
  permissions: string[];
  current_user: ObjectReference;
}

/** What the settings of a project are filled from. */
export interface ProjectDraft {
  project: Project;
  categories: ProjectCategoryDraft[];
  statuses: ProjectStatusDraft[];
}

export interface CreateProjectPayload {
  name: string;
  description?: string | null;
  type?: ObjectReference | null;
  icon?: ObjectReference | null;
  hidden_work_log_enabled: boolean;
  work_log_description_required: boolean;
  estimation_unit: EstimationUnitEnum;
}

// Mirrors the back-end, which models UpdateProjectRequest separately from CreateProjectRequest.
export type UpdateProjectPayload = CreateProjectPayload; // NOSONAR

export enum ProjectSortFieldEnum {
  NAME = 'name',
  CREATED_AT = 'created_at',
  UPDATED_AT = 'updated_at',
}

export interface GetAllProjectsSearchParams {
  q?: string;
  type_id?: string;
  only_active?: boolean;
  owned_only?: boolean;
  /** The fields to sort by, separated by commas; `-` before one goes from the last to the first. */
  sort?: string;
  cursor?: string;
  limit?: number;
}

export interface WorkLogRules {
  /** Whether time may be written down where only some see it. */
  readonly hiddenEnabled: boolean;
  readonly descriptionRequired: boolean;
}
