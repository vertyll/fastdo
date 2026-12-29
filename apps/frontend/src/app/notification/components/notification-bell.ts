import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroBell, heroEllipsisVertical, heroEnvelopeOpen, heroTrash } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiDialogs } from '@vertyll/ui/dialog';
import { UiLoadMore } from '@vertyll/ui/load-more';
import { UiMenu, UiMenuItem, UiMenuTrigger } from '@vertyll/ui/menu';
import { UiNotification } from '@vertyll/ui/notification';
import { UiRelativeTimePipe } from '@vertyll/ui/pipes';
import { UiPopover, UiPopoverTrigger } from '@vertyll/ui/popover';
import { UiStatus } from '@vertyll/ui/status';
import { UiTooltip } from '@vertyll/ui/tooltip';
import { UiTopBarAction } from '@vertyll/ui/top-bar';
import { noop } from 'rxjs';
import { InvitationAnswers } from '../../project/data-access/invitation-answers';
import { Answer } from '../../shared/components/answer';
import { Confirmations } from '../../shared/services/confirmations';
import { Language } from '../../shared/services/language';
import { NotificationState } from '../data-access/notification-state';
import { NotificationDto } from '../notification';
import { answerableInvitations, routeOf } from '../utils/notification-route';
import { NotificationDetails } from './notification-details';

const MOST_COUNTED = 99;

@Component({
  selector: 'app-notification-bell',
  imports: [
    Answer,
    NgIconComponent,
    RouterLink,
    TranslatePipe,
    UiButton,
    UiLoadMore,
    UiMenu,
    UiMenuItem,
    UiMenuTrigger,
    UiNotification,
    UiPopover,
    UiPopoverTrigger,
    UiRelativeTimePipe,
    UiStatus,
    UiTooltip,
    UiTopBarAction,
  ],
  viewProviders: [provideIcons({ heroBell, heroEllipsisVertical, heroEnvelopeOpen, heroTrash })],
  templateUrl: './notification-bell.html',
  styleUrl: './notification-bell.css',
})
export class NotificationBell {
  protected readonly state = inject(NotificationState);
  private readonly invitations = inject(InvitationAnswers);
  private readonly router = inject(Router);
  private readonly dialogs = inject(UiDialogs);
  private readonly confirmations = inject(Confirmations);

  protected readonly language = inject(Language);
  protected readonly notifications = this.state.notifications;
  protected readonly unread = this.state.unreadCount;
  protected readonly live = this.state.webSocketConnected;
  protected readonly count = computed(() => (this.unread() > MOST_COUNTED ? `${MOST_COUNTED}+` : this.unread()));
  protected readonly answerable = computed(() => answerableInvitations(this.notifications()));
  protected readonly open = signal(false);
  protected readonly now = signal(Date.now());

  protected readonly answering = this.invitations.answering;

  protected handleOpen(open: boolean): void {
    this.open.set(open);
    if (open) {
      this.now.set(Date.now());
      this.state.refreshNotifications();
    }
  }

  protected show(notification: NotificationDto): void {
    this.markAsRead(notification);
    this.open.set(false);
    const route = routeOf(notification);
    if (route) {
      void this.router.navigate(route);
    } else {
      this.showDetails(notification);
    }
  }

  protected showDetails(notification: NotificationDto): void {
    this.markAsRead(notification);
    this.open.set(false);
    this.dialogs.open(NotificationDetails, { data: notification });
  }

  protected markAsRead(notification: NotificationDto): void {
    if (!notification.is_read) {
      this.state.markAsRead(notification.id).subscribe();
    }
  }

  protected markAllAsRead(): void {
    this.state.markAllAsRead().subscribe();
  }

  protected dismiss(notification: NotificationDto): void {
    this.state.dismiss(notification.id).subscribe();
  }

  protected async clearAll(): Promise<void> {
    this.open.set(false);
    const sure = await this.confirmations.destructive(
      'interface.notifications.clearAll',
      'interface.notifications.confirmClearAll',
      {},
      'interface.notifications.clearAll',
    );
    if (sure) {
      this.state.dismissAll().subscribe();
    }
  }

  protected answer(notification: NotificationDto, accept: boolean): void {
    if (notification.subject === null || this.answering() !== null) {
      return;
    }
    this.invitations.answer(notification.subject.id, notification.project?.id ?? null, accept).subscribe({
      next: () => {
        this.state.refreshNotifications();
        this.open.set(false);
      },
      error: noop,
    });
  }
}
