import { ObjectReference } from '../../shared/utils/object-reference';

/** What a project estimates its tasks in. */
export enum EstimationUnitEnum {
  STORY_POINTS = 'STORY_POINTS',
  TIME = 'TIME',
}

export type Project = {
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
};

export type ProjectListItem = {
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
};

export type ProjectDetails = {
  project: Project;
  type: ProjectType | null;
  members: ProjectMember[];
  categories: ProjectCategory[];
  statuses: ProjectStatus[];
  permissions: string[];
  current_user: ObjectReference;
};

export enum ProjectTypeCodeEnum {
  TICKETS = 'TICKETS',
  BACKLOG = 'BACKLOG',
}

export type ProjectType = {
  id: string;
  code: ProjectTypeCodeEnum;
  name: string;
  language: string;
  description: string | null;
  is_active: boolean;
  version: number | null;
};

export type Translation = {
  language: string;
  name: string;
  description?: string | null;
};

export type ProjectCategory = {
  id: string;
  project: ObjectReference;
  name: string;
  language: string;
  color: string;
  is_active: boolean;
  version: number | null;
};

/** A category as a form gets it: its texts in every language, beside those the reader reads. */
export type ProjectCategoryDraft = ProjectCategory & { translations: Translation[] };

/** How far along a task with a status is: a status in `DONE` completes it. */
export enum StatusStageEnum {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
}

export type ProjectStatus = {
  id: string;
  project: ObjectReference;
  name: string;
  language: string;
  color: string;
  is_active: boolean;
  version: number | null;
  stage: StatusStageEnum;
  position: number;
};

export type ProjectStatusDraft = ProjectStatus & { translations: Translation[] };

/** What the settings of a project are filled from. */
export type ProjectDraft = {
  project: Project;
  categories: ProjectCategoryDraft[];
  statuses: ProjectStatusDraft[];
};

export type ProjectRole = {
  id: string;
  code: string;
  name: string;
  language: string;
  description: string | null;
  permissions: string[];
  is_active: boolean;
  version: number | null;
};

export type ProjectMemberRole = {
  id: string;
  code: string;
  name: string;
  language: string;
  permissions: string[];
};

export type ProjectMemberUser = {
  id: string;
  email: string;
  display_name: string;
  avatar: ObjectReference | null;
};

export type ProjectMember = {
  id: string;
  project: ObjectReference;
  user: ProjectMemberUser;
  role: ProjectMemberRole;
  assigned_at: string;
  version: number | null;
};

export enum InvitationStatusEnum {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  EXPIRED = 'EXPIRED',
}

export type ProjectInvitation = {
  id: string;
  project: { id: string; name: string | null };
  invitee_email: string;
  inviter: ObjectReference;
  role: ObjectReference;
  status: InvitationStatusEnum;
  expires_at: string;
  created_at: string;
  version: number | null;
};

export type CreateProjectPayload = {
  name: string;
  description?: string | null;
  type?: ObjectReference | null;
  icon?: ObjectReference | null;
  hidden_work_log_enabled: boolean;
  work_log_description_required: boolean;
  estimation_unit: EstimationUnitEnum;
};

// Mirrors the back-end, which models UpdateProjectRequest separately from CreateProjectRequest.
export type UpdateProjectPayload = CreateProjectPayload; // NOSONAR

export enum ProjectSortFieldEnum {
  NAME = 'name',
  CREATED_AT = 'created_at',
  UPDATED_AT = 'updated_at',
}

export type GetAllProjectsSearchParams = {
  q?: string;
  type_id?: string;
  only_active?: boolean;
  owned_only?: boolean;
  /** The fields to sort by, separated by commas; `-` before one goes from the last to the first. */
  sort?: string;
  cursor?: string;
  limit?: number;
};

export type WorkLogRules = {
  /** Whether time may be written down where only some see it. */
  readonly hiddenEnabled: boolean;
  readonly descriptionRequired: boolean;
};
