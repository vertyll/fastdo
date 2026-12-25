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
  isActive: boolean;
  type: ObjectReference | null;
  icon: ObjectReference | null;
  owner: ObjectReference;
  createdAt: string;
  updatedAt: string;
  version: number | null;
  permissions: string[];
  hiddenWorkLogEnabled: boolean;
  workLogDescriptionRequired: boolean;
  estimationUnit: EstimationUnitEnum;
};

export type ProjectListItem = {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  icon: ObjectReference | null;
  type: ObjectReference | null;
  memberCount: number;
  createdAt: string;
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
  currentUser: ObjectReference;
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
  isActive: boolean;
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
  isActive: boolean;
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
  isActive: boolean;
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
  isActive: boolean;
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
  displayName: string;
  avatar: ObjectReference | null;
};

export type ProjectMember = {
  id: string;
  project: ObjectReference;
  user: ProjectMemberUser;
  role: ProjectMemberRole;
  assignedAt: string;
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
  inviteeEmail: string;
  inviter: ObjectReference;
  role: ObjectReference;
  status: InvitationStatusEnum;
  expiresAt: string;
  createdAt: string;
  version: number | null;
};

export type CreateProjectPayload = {
  name: string;
  description?: string | null;
  type?: ObjectReference | null;
  icon?: ObjectReference | null;
  hiddenWorkLogEnabled: boolean;
  workLogDescriptionRequired: boolean;
  estimationUnit: EstimationUnitEnum;
};

// Mirrors the back-end, which models UpdateProjectRequest separately from CreateProjectRequest.
export type UpdateProjectPayload = CreateProjectPayload; // NOSONAR

export enum ProjectSortFieldEnum {
  NAME = 'NAME',
  CREATED_AT = 'CREATED_AT',
  UPDATED_AT = 'UPDATED_AT',
}

export type GetAllProjectsSearchParams = {
  searchTerm?: string;
  typeId?: string;
  onlyActive?: boolean;
  ownedOnly?: boolean;
  sortBy?: ProjectSortFieldEnum;
  sortDescending?: boolean;
  page?: number;
  size?: number;
};

export type WorkLogRules = {
  /** Whether time may be written down where only some see it. */
  readonly hiddenEnabled: boolean;
  readonly descriptionRequired: boolean;
};
