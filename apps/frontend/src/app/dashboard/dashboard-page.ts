import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { UiBadge } from '@vertyll/ui/badge';
import { UiCard } from '@vertyll/ui/card';
import { UiPageHeader } from '@vertyll/ui/layout';
import { UiList, UiListItem } from '@vertyll/ui/list';
import { UiLoadMore } from '@vertyll/ui/load-more';
import { UiScrollArea } from '@vertyll/ui/scroll-area';
import { UiHeading, UiLink } from '@vertyll/ui/typography';
import { today } from '@vertyll/ui/utilities';
import { noop } from 'rxjs';
import { RowsSkeleton } from '../shared/components/rows-skeleton';
import { NotificationState } from '../notification/data-access/notification-state';
import { InvitationAnswers } from '../project/data-access/invitation-answers';
import { ProjectsApi } from '../project/data-access/projects-api';
import { ProjectSortFieldEnum } from '../project/project';
import { InvitationStatusEnum, ProjectInvitation } from '../project/project-invitation';
import { Answer } from '../shared/components/answer';
import { Avatar } from '../shared/components/avatar';
import { ColorLabel } from '../shared/components/color-label';
import { LoadFailed } from '../shared/components/load-failed';
import { AppDatePipe } from '../shared/pipes/app-date-pipe';
import { Language } from '../shared/services/language';
import { endlessList } from '../shared/utils/endless-list';
import { refreshable } from '../shared/services/page-refresh';
import { latest } from '../shared/utils/latest';
import { TaskType } from '../task/components/task-type';
import { TasksApi } from '../task/data-access/tasks-api';
import { AssignedTask } from '../task/task';
import { isOverdue, PRIORITY_TONES } from '../task/utils/task-looks';

/** How many tasks or projects come at a time. */
const PART = 20;

/** Where the signed-in person starts: what waits for them, whatever project it is in. */
@Component({
  selector: 'app-dashboard-page',
  imports: [
    RowsSkeleton,
    Answer,
    AppDatePipe,
    Avatar,
    ColorLabel,
    LoadFailed,
    RouterLink,
    TaskType,
    TranslatePipe,
    UiBadge,
    UiCard,
    UiHeading,
    UiLink,
    UiList,
    UiListItem,
    UiLoadMore,
    UiPageHeader,
    UiScrollArea,
  ],
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.css',
})
export class DashboardPage {
  private readonly tasksApi = inject(TasksApi);
  private readonly projectsApi = inject(ProjectsApi);
  private readonly notifications = inject(NotificationState);
  private readonly language = inject(Language);
  private readonly answers = inject(InvitationAnswers);

  protected readonly tones = PRIORITY_TONES;

  protected readonly tasks = endlessList(
    () => this.tasksApi.getAssignedToMe(PART),
    () => this.language.current(),
  );
  protected readonly projects = endlessList(() =>
    this.projectsApi.getFirst({
      only_active: true,
      sort: `-${ProjectSortFieldEnum.UPDATED_AT}`,
      limit: PART,
    }),
  );

  private readonly invitationsResource = rxResource({
    params: () => this.answers.given(),
    stream: () => this.projectsApi.getMyInvitations(),
  });
  private readonly myInvitations = latest(this.invitationsResource);
  protected readonly invitations = computed(() =>
    (this.myInvitations() ?? []).filter(({ status }) => status === InvitationStatusEnum.PENDING),
  );

  protected readonly answering = this.answers.answering;

  constructor() {
    const lists = [this.tasks, this.projects, this.invitationsResource];
    refreshable({
      isLoading: computed(
        () => this.tasks.loading() || this.projects.loading() || this.invitationsResource.isLoading(),
      ),
      reload: () => lists.forEach(list => list.reload()),
    });
  }

  protected overdue({ due_date, task }: AssignedTask): boolean {
    return isOverdue(due_date, task.completed, today());
  }

  protected answer({ id, project }: ProjectInvitation, accept: boolean): void {
    this.answers
      .answer(id, project.id, accept)
      .subscribe({ next: () => this.notifications.refreshNotifications(), error: noop });
  }
}
