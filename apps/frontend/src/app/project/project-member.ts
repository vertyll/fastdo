import { ObjectReference } from '../shared/utils/object-reference';

export interface ProjectRole {
  id: string;
  code: string;
  name: string;
  language: string;
  description: string | null;
  permissions: string[];
  is_active: boolean;
  version: number | null;
}

export interface ProjectMemberRole {
  id: string;
  code: string;
  name: string;
  language: string;
  permissions: string[];
}

export interface ProjectMemberUser {
  id: string;
  email: string;
  display_name: string;
  avatar: ObjectReference | null;
}

export interface ProjectMember {
  id: string;
  project: ObjectReference;
  user: ProjectMemberUser;
  role: ProjectMemberRole;
  assigned_at: string;
  version: number | null;
}
