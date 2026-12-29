import { ObjectReference } from '../shared/utils/object-reference';

export enum FileScopeEnum {
  USER_AVATAR = 'USER_AVATAR',
  PROJECT_ICON = 'PROJECT_ICON',
  TASK_ATTACHMENT = 'TASK_ATTACHMENT',
}

/** What a file belongs to: the kind of that object, and its id where it exists already. */
export interface FileScope {
  type: FileScopeEnum;
  id: string | null;
}

export enum UploadStatusEnum {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  DELETED = 'DELETED',
}

export interface UploadTicket {
  file: ObjectReference;
  upload_url: string;
  expires_at: string;
  max_size_bytes: number;
}

export interface DownloadTicket {
  file: { id: string; original_name: string; content_type: string };
  download_url: string;
  expires_at: string;
}

/** How far a file on its way is: the percent sent, then the stored file. */
export type UploadStep = { readonly percent: number } | { readonly stored: StoredFile };

export interface StoredFile {
  id: string;
  original_name: string;
  content_type: string;
  size_bytes: number;
  status: UploadStatusEnum;
  scope: FileScope;
  created_at: string;
}

export interface RequestUploadPayload {
  original_name: string;
  content_type: string;
  declared_size_bytes: number;
  scope: FileScope;
}
