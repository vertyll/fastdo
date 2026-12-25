import { ObjectReference } from '../../shared/utils/object-reference';

export enum FileScopeEnum {
  USER_AVATAR = 'USER_AVATAR',
  PROJECT_ICON = 'PROJECT_ICON',
  TASK_ATTACHMENT = 'TASK_ATTACHMENT',
}

/** What a file belongs to: the kind of that object, and its id where it exists already. */
export type FileScope = {
  type: FileScopeEnum;
  id: string | null;
};

export enum UploadStatusEnum {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  DELETED = 'DELETED',
}

export type UploadTicket = {
  file: ObjectReference;
  uploadUrl: string;
  expiresAt: string;
  maxSizeBytes: number;
};

export type DownloadTicket = {
  file: { id: string; originalName: string; contentType: string };
  downloadUrl: string;
  expiresAt: string;
};

/** How far a file on its way is: the percent sent, then the stored file. */
export type UploadStep = { readonly percent: number } | { readonly stored: StoredFile };

export type StoredFile = {
  id: string;
  originalName: string;
  contentType: string;
  sizeBytes: number;
  status: UploadStatusEnum;
  scope: FileScope;
  createdAt: string;
};

export type RequestUploadPayload = {
  originalName: string;
  contentType: string;
  declaredSizeBytes: number;
  scope: FileScope;
};
