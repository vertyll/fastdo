export type RoleScope = 'GLOBAL' | 'PROJECT';

export interface Role {
  id: string;
  name: string;
  description: string | null;
  permissions: string[];
  unrestricted: boolean;
  system: boolean;
  scope: RoleScope;
  version: number | null;
}

export interface Permission {
  id: string;
  name: string;
  module: string;
  scope: RoleScope;
  description: string | null;
  granted_by_roles: string[];
}

export interface PermissionModule {
  module: string;
  permissions: Permission[];
}

export interface CreateRolePayload {
  name: string;
  description: string | null;
  permissions: string[];
  scope: RoleScope;
}

export interface UpdateRolePayload {
  description: string | null;
  permissions: string[];
}

export interface AdminUser {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  roles: string[];
  version: number | null;
}
