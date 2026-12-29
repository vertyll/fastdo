import { RoleEnum } from '../shared/role';
import { ObjectReference } from '../shared/utils/object-reference';

export interface User {
  id: string;
  keycloak_id: string | null;
  first_name: string;
  last_name: string;
  email: string;
  roles: RoleEnum[];
  permissions: string[];
  avatar: ObjectReference | null;
  phone_number: string | null;
  address: string | null;
  created_at: string | null;
  updated_at: string | null;
  version: number | null;
}

export interface UpdateProfilePayload {
  first_name: string;
  last_name: string;
  avatar?: ObjectReference | null;
  phone_number?: string | null;
  address?: string | null;
}
