import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroChevronDown, heroClock, heroEllipsisVertical, heroPencil } from '@ng-icons/heroicons/outline';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiBreadcrumb, UiBreadcrumbItem } from '@vertyll/ui/breadcrumb';
import { UiButton } from '@vertyll/ui/button';
import { UiCard } from '@vertyll/ui/card';
import { UiPageHeader } from '@vertyll/ui/layout';
import { UiMenu, UiMenuItem, UiMenuTrigger } from '@vertyll/ui/menu';
import { UiProgressBar } from '@vertyll/ui/progress';
import { UiLoading } from '@vertyll/ui/loading';
import { UiTab, UiTabs } from '@vertyll/ui/tabs';
import { today } from '@vertyll/ui/utilities';
import { Attachment } from '../file/components/attachment';
import { ProjectSpace } from '../project/project-space';
import { ColorLabel } from '../shared/components/color-label';
import { LinkedText } from '../shared/components/linked-text';
import { LoadFailed } from '../shared/components/load-failed';
import { TaskPermissionEnum } from '../shared/enums/task-permission.enum';
import { TaskTypeEnum } from '../shared/enums/task-type.enum';
import { AppDatePipe } from '../shared/pipes/app-date-pipe';
import { DurationPipe } from '../shared/pipes/duration-pipe';
import { Confirmations } from '../shared/services/confirmations';
import { Language } from '../shared/services/language';
import { Messages } from '../shared/services/messages';
import { minutesOf } from '../shared/utils/duration';
import { latest } from '../shared/utils/latest';
import { EpicTasks } from './components/epic-tasks';
import { TaskAssignees } from './components/task-assignees';
import { TaskComments } from './components/task-comments';
import { TaskLabels } from './components/task-labels';
import { TaskLinks } from './components/task-links';
import { WorkLog } from './components/work-log';
import { TasksApi } from './data-access/tasks-api';
import { isOverdue } from './utils/task-looks';
import { LinkDialogs } from './link-dialogs';
import { WorkLogDialogs } from './work-log-dialogs';

@Component({
  selector: 'app-task-details-page',
  imports: [
    AppDatePipe,
    Attachment,
    ColorLabel,
    DurationPipe,
    EpicTasks,
    LinkedText,
    LoadFailed,
    NgIconComponent,
    RouterLink,
    TaskAssignees,
    TaskComments,
    TaskLabels,
    TaskLinks,
    TranslatePipe,
    UiBreadcrumb,
    UiBreadcrumbItem,
    UiButton,
    UiCard,
    UiMenu,
    UiMenuItem,
    UiMenuTrigger,
    UiPageHeader,
    UiProgressBar,
    UiLoading,
    UiTab,
    UiTabs,
    WorkLog,
  ],
  viewProviders: [provideIcons({ heroChevronDown, heroClock, heroEllipsisVertical, heroPencil })],
  templateUrl: './task-details-page.html',
  styleUrl: './task-details-page.css',
})
export class TaskDetailsPage {
  private readonly api = inject(TasksApi);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly language = inject(Language);
  private readonly confirmations = inject(Confirmations);
  private readonly messages = inject(Messages);
  private readonly workLogs = inject(WorkLogDialogs);
  private readonly links = inject(LinkDialogs);

  protected readonly space = inject(ProjectSpace);
  protected readonly types = TaskTypeEnum;

  public readonly taskId = input.required<string>();

  protected readonly resource = rxResource({
    params: () => ({ taskId: this.taskId(), language: this.language.current() }),
    stream: ({ params }) => this.api.getOne(params.taskId),
  });
  private readonly loaded = latest(this.resource);
  protected readonly details = computed(() => {
    const details = this.loaded();
    return details?.task.id === this.taskId() ? details : undefined;
  });

  protected readonly comments = computed(() => this.may(TaskPermissionEnum.COMMENT));
  protected readonly teamComments = computed(() => this.may(TaskPermissionEnum.VIEW_TEAM_COMMENTS));
  protected readonly logs = computed(() => this.may(TaskPermissionEnum.LOG_WORK));
  protected readonly plans = computed(() => this.may(TaskPermissionEnum.MANAGE_TASKS));

  protected readonly overdue = computed(() => {
    const task = this.details()?.task;
    return task !== undefined && isOverdue(task.due_date, task.completed_at !== null, today());
  });

  /** How much of the estimate is used; `null` without one. */
  protected readonly used = computed(() => {
    const task = this.details()?.task;
    const estimated = task?.estimated_duration ? minutesOf(task.estimated_duration) : 0;
    return task && estimated ? Math.min((minutesOf(task.worked_duration) / estimated) * 100, 100) : null;
  });

  /** The status as chosen, before the server has answered. */
  protected readonly statusId = linkedSignal(() => this.details()?.task.status?.id ?? null);
  private readonly status = computed(() => this.space.statuses().find(({ id }) => id === this.statusId()));
  protected readonly statusColor = computed(() => this.status()?.color ?? null);
  protected readonly statusName = computed(() => this.status()?.name ?? '-');

  /** The language the name is in, which is another one than the page's where the project has no name in that. */
  protected readonly statusLanguage = computed(() => this.status()?.language);

  /** An epic opens on its tasks, any other task on what was said about it. */
  protected readonly tab = linkedSignal<string | undefined>(() =>
    this.details()?.task.type === TaskTypeEnum.EPIC ? 'tasks' : 'comments',
  );

  /** Counts the changes of the work log made from here, so that its list loads anew. */
  protected readonly logged = signal(0);

  protected changeStatus(statusId: string): void {
    const task = this.details()?.task;
    if (!task || statusId === this.statusId()) {
      return;
    }
    this.statusId.set(statusId);
    this.api.changeStatus(task.id, statusId, task.version).subscribe({
      next: () => this.resource.reload(),
      error: () => {
        this.statusId.set(task.status?.id ?? null);
        this.resource.reload();
      },
    });
  }

  protected async logWork(): Promise<void> {
    const details = this.details();
    if (details && (await this.workLogs.log(details.task.id, this.space.workLogRules()))) {
      this.logged.update(count => count + 1);
      this.resource.reload();
    }
  }

  protected async link(): Promise<void> {
    const details = this.details();
    if (details && (await this.links.add(details.task.project.id, details.task.id, details.links))) {
      this.resource.reload();
      this.tab.set('links');
    }
  }

  protected async delete(): Promise<void> {
    const task = this.details()?.task;
    if (
      task &&
      (await this.confirmations.destructive('interface.task.deleteTask', 'interface.task.deleteText', {
        name: task.name,
      }))
    ) {
      this.api.delete(task.id, task.version).subscribe({
        next: () => {
          this.messages.success('interface.task.deleted', { count: 1 });
          void this.router.navigate(['/projects', task.project.id]);
        },
        error: () => {},
      });
    }
  }

  private may(permission: TaskPermissionEnum): boolean {
    return this.details()?.permissions.includes(permission) ?? false;
  }
}
