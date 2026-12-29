import { Component, inject, input, linkedSignal, output, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroEllipsisVertical } from '@ng-icons/heroicons/outline';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiBadge } from '@vertyll/ui/badge';
import { UiButton } from '@vertyll/ui/button';
import { UiList, UiListItem } from '@vertyll/ui/list';
import { UiMenu, UiMenuItem, UiMenuTrigger } from '@vertyll/ui/menu';
import { UiPagination } from '@vertyll/ui/pagination';
import { UiSegment, UiSegmented } from '@vertyll/ui/segmented';
import { noop } from 'rxjs';
import { AuthStore } from '../../core/auth/auth-store';
import { LoadFailed } from '../../shared/components/load-failed';
import { AppDatePipe } from '../../shared/pipes/app-date-pipe';
import { DurationPipe } from '../../shared/pipes/duration-pipe';
import { Confirmations } from '../../shared/services/confirmations';
import { latest } from '../../shared/utils/latest';
import { cursorPages, FIRST_PAGE, PagePlace } from '../../shared/utils/list-query';
import { TasksApi } from '../data-access/tasks-api';
import { WorkLogRules } from '../../project/project';
import { WorkLogEntry, WorkLogVisibility } from '../work-log';
import { WorkLogDialogs } from '../work-log-dialogs';

const PAGE_SIZE = 10;

/** The time written down for a task. */
@Component({
  selector: 'app-work-log',
  imports: [
    AppDatePipe,
    DurationPipe,
    LoadFailed,
    NgIconComponent,
    TranslatePipe,
    UiBadge,
    UiButton,
    UiList,
    UiListItem,
    UiMenu,
    UiMenuItem,
    UiMenuTrigger,
    UiPagination,
    UiSegment,
    UiSegmented,
  ],
  viewProviders: [provideIcons({ heroEllipsisVertical })],
  templateUrl: './work-log.html',
  styleUrl: './work-log.css',
})
export class WorkLog {
  private readonly api = inject(TasksApi);
  private readonly dialogs = inject(WorkLogDialogs);
  private readonly confirmations = inject(Confirmations);
  private readonly translate = inject(TranslateService);

  public readonly taskId = input.required<string>();
  public readonly rules = input.required<WorkLogRules>();
  /** Changes whenever time is written down elsewhere on the page. */
  public readonly refresh = input.required<number>();
  public readonly changed = output();

  protected readonly userId = inject(AuthStore).userId;
  protected readonly visibilities: readonly WorkLogVisibility[] = ['ALL', 'VISIBLE', 'HIDDEN'];
  protected readonly visibility = signal<WorkLogVisibility>('ALL');
  private readonly place = linkedSignal<unknown, PagePlace>({
    source: () => ({ taskId: this.taskId(), visibility: this.visibility(), refresh: this.refresh() }),
    computation: () => FIRST_PAGE,
  });
  protected readonly paging = cursorPages(
    () => this.log()?.entries,
    () => PAGE_SIZE,
    this.place,
    place => this.place.set(place),
  );

  protected readonly resource = rxResource({
    params: () => ({
      taskId: this.taskId(),
      page: this.paging.params(),
      visibility: this.visibility(),
      refresh: this.refresh(),
    }),
    stream: ({ params }) => this.api.getWorkLog(params.taskId, params.page, params.visibility),
  });
  protected readonly log = latest(this.resource);
  protected readonly pageText = (page: number, amountPages: number): string =>
    this.translate.instant('interface.paginator.pageXOfY', { page, amountPages });

  protected async edit(entry: WorkLogEntry): Promise<void> {
    if (await this.dialogs.edit(entry, this.rules())) {
      this.reload();
    }
  }

  protected async remove(entry: WorkLogEntry): Promise<void> {
    if (await this.confirmations.destructive('interface.workLog.delete', 'interface.workLog.deleteText')) {
      this.api.deleteWorkLogEntry(entry.id).subscribe({ next: () => this.reload(), error: noop });
    }
  }

  private reload(): void {
    this.resource.reload();
    this.changed.emit();
  }
}
