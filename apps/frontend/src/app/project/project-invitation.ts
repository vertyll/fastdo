import { ObjectReference } from '../shared/utils/object-reference';

export enum InvitationStatusEnum {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  EXPIRED = 'EXPIRED',
}

export interface ProjectInvitation {
  id: string;
  project: { id: string; name: string | null };
  invitee_email: string;
  inviter: ObjectReference;
  role: ObjectReference;
  status: InvitationStatusEnum;
  expires_at: string;
  created_at: string;
  version: number | null;
}
