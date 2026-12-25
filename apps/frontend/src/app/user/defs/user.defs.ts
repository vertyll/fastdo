import { RoleEnum } from '../../shared/enums/role.enum';
import { ObjectReference } from '../../shared/utils/object-reference';

export type User = {
  id: number;
  keycloakId: string | null;
  firstName: string;
  lastName: string;
  email: string;
  roles: RoleEnum[];
  permissions: string[];
  avatar: ObjectReference | null;
  phoneNumber: string | null;
  address: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  version: number | null;
};

export type UpdateProfilePayload = {
  firstName: string;
  lastName: string;
  avatar?: ObjectReference | null;
  phoneNumber?: string | null;
  address?: string | null;
};
