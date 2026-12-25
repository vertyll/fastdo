import { NotificationTypeEnum } from './notification-type.enum';
import { ObjectReference } from '../../shared/utils/object-reference';

export interface NotificationDto {
  id: string;
  type: NotificationTypeEnum;
  messageKey: string;
  params: Record<string, string>;
  project: ObjectReference | null;
  subject: ObjectReference | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
  version: number | null;
}

export interface NotificationSettingsDto {
  mutedTypes: NotificationTypeEnum[];
  emailEnabledTypes: NotificationTypeEnum[];
  availableTypes: NotificationTypeEnum[];
  version: number | null;
}

export interface UpdateNotificationSettingsDto {
  mutedTypes: NotificationTypeEnum[];
  emailEnabledTypes: NotificationTypeEnum[];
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
