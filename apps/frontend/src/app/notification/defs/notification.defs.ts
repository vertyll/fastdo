import { NotificationTypeEnum } from './notification-type.enum';
import { ObjectReference } from '../../shared/utils/object-reference';

export interface NotificationDto {
  id: string;
  type: NotificationTypeEnum;
  message_key: string;
  params: Record<string, string>;
  project: ObjectReference | null;
  subject: ObjectReference | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
  version: number | null;
}

export interface NotificationSettingsDto {
  muted_types: NotificationTypeEnum[];
  email_enabled_types: NotificationTypeEnum[];
  available_types: NotificationTypeEnum[];
  version: number | null;
}

export interface UpdateNotificationSettingsDto {
  muted_types: NotificationTypeEnum[];
  email_enabled_types: NotificationTypeEnum[];
}

export interface UnreadCountDto {
  unread: number;
}

export type NotificationWsEventType = 'connected' | 'disconnected' | 'notification-received' | 'unread-count';

export interface NotificationWsEvent {
  type: NotificationWsEventType;
  notification?: NotificationDto;
  unread?: number;
}
