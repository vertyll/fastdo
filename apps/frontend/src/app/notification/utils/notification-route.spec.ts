import { describe, expect, it } from 'vitest';
import { NotificationTypeEnum } from '../defs/notification-type.enum';
import { NotificationDto } from '../defs/notification.defs';
import { answerableInvitations, routeOf } from './notification-route';

function notification(changes: Partial<NotificationDto>): NotificationDto {
  return {
    id: 'n1',
    type: NotificationTypeEnum.TASK_ASSIGNED,
    message_key: 'notification.taskAssigned',
    params: {},
    project: { id: 'p1' },
    subject: { id: 't1' },
    is_read: false,
    read_at: null,
    created_at: '2026-12-01T10:00:00Z',
    version: 0,
    ...changes,
  };
}

describe('routeOf', () => {
  it('leads to the task a notification is about', () => {
    expect(routeOf(notification({}))).toEqual(['/projects', 'p1', 'tasks', 't1']);
  });

  it('leads to the project a member joined', () => {
    expect(routeOf(notification({ type: NotificationTypeEnum.PROJECT_MEMBER_JOINED }))).toEqual(['/projects', 'p1']);
  });

  it('leads nowhere for an invitation, as its project cannot be opened yet', () => {
    expect(routeOf(notification({ type: NotificationTypeEnum.PROJECT_INVITATION }))).toBeNull();
  });
});

describe('answerableInvitations', () => {
  it('keeps only the newest of several invitations to one project', () => {
    const type = NotificationTypeEnum.PROJECT_INVITATION;
    const older = notification({ id: 'old', type, subject: { id: 'i1' } });
    const newer = notification({ id: 'new', type, subject: { id: 'i1' }, created_at: '2026-12-02T10:00:00Z' });

    expect([...answerableInvitations([older, newer])]).toEqual(['new']);
  });
});
