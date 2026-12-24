import { NotificationTypeEnum } from '../defs/notification-type.enum';
import { NotificationDto } from '../defs/notification.defs';

const ABOUT_TASKS: ReadonlySet<NotificationTypeEnum> = new Set([
  NotificationTypeEnum.TASK_CREATED,
  NotificationTypeEnum.TASK_ASSIGNED,
  NotificationTypeEnum.TASK_STATUS_CHANGED,
  NotificationTypeEnum.TASK_COMMENT_ADDED,
]);

/** The page of what a notification is about, or `null` when there is none to open. */
export function routeOf(notification: NotificationDto): string[] | null {
  if (!notification.projectId) {
    return null;
  }
  if (ABOUT_TASKS.has(notification.type) && notification.subjectId) {
    return ['/projects', notification.projectId, 'tasks', notification.subjectId];
  }
  return notification.type === NotificationTypeEnum.PROJECT_MEMBER_JOINED
    ? ['/projects', notification.projectId]
    : null;
}

/** The invitations that can still be answered: of several about one project, only the newest. */
export function answerableInvitations(notifications: readonly NotificationDto[]): ReadonlySet<string> {
  const newest = new Map<string, NotificationDto>();
  for (const notification of notifications) {
    if (notification.type !== NotificationTypeEnum.PROJECT_INVITATION || !notification.subjectId) {
      continue;
    }
    const previous = newest.get(notification.subjectId);
    if (!previous || notification.createdAt > previous.createdAt) {
      newest.set(notification.subjectId, notification);
    }
  }
  return new Set([...newest.values()].map(notification => notification.id));
}
