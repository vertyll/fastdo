import { Component, computed, inject, linkedSignal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiCard } from '@vertyll/ui/card';
import { UiChart, UiShareChart } from '@vertyll/ui/chart';
import { UiGrid, UiGridSpan } from '@vertyll/ui/grid';
import { UiLoading } from '@vertyll/ui/loading';
import { UiProgressBar } from '@vertyll/ui/progress';
import { UiSelect } from '@vertyll/ui/select';
import { UiStat } from '@vertyll/ui/stat';
import { forkJoin } from 'rxjs';
import { ProjectSpace } from '../project/project-space';
import { LoadFailed } from '../shared/components/load-failed';
import { AppDatePipe, formatDate } from '../shared/pipes/app-date-pipe';
import { EstimatePipe } from './pipes/estimate-pipe';
import { Language } from '../shared/services/language';
import { controlOf } from '../shared/utils/control-of';
import { formatDuration, minutesOf } from '../shared/utils/duration';
import { refreshable } from '../shared/services/page-refresh';
import { latest } from '../shared/utils/latest';
import { ReportApi } from './data-access/report-api';
import { SprintApi } from './data-access/sprint-api';
import { SprintStateEnum } from './defs/sprint.defs';
import { idealLine, shares, velocityOf } from './utils/reports';

/** More people than this in the chart of who has what would not be told apart. */
const MOST_PEOPLE = 12;

/** How the work of a project goes: what is done, what is left, and how fast. */
@Component({
  selector: 'app-reports-page',
  imports: [
    AppDatePipe,
    EstimatePipe,
    LoadFailed,
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    UiCard,
    UiChart,
    UiGrid,
    UiGridSpan,
    UiLoading,
    UiProgressBar,
    UiSelect,
    UiShareChart,
    UiStat,
  ],
  templateUrl: './reports-page.html',
  styleUrl: './reports-page.css',
})
export class ReportsPage {
  private readonly reports = inject(ReportApi);
  private readonly sprintsApi = inject(SprintApi);
  private readonly translate = inject(TranslateService);
  private readonly language = inject(Language);

  protected readonly space = inject(ProjectSpace);

  protected readonly resource = rxResource({
    params: () => ({ projectId: this.space.projectId(), language: this.language.current() }),
    stream: ({ params: { projectId } }) =>
      forkJoin({ summary: this.reports.getSummary(projectId), sprints: this.sprintsApi.getAll(projectId) }),
  });
  protected readonly loaded = latest(this.resource);
  protected readonly summary = computed(() => this.loaded()?.summary);

  protected readonly stats = computed(() => {
    const summary = this.summary();
    if (!summary) {
      return [];
    }
    const [worked, estimated] = [minutesOf(summary.worked_duration), minutesOf(summary.estimated_duration)];
    return [
      { key: 'interface.reports.completed', value: `${summary.completed} / ${summary.total}` },
      ...(this.space.inPoints()
        ? [{ key: 'interface.reports.points', value: `${summary.completed_points} / ${summary.total_points}` }]
        : []),
      { key: 'interface.reports.overdue', value: String(summary.overdue) },
      {
        key: 'interface.reports.time',
        value:
          !this.space.inPoints() && estimated
            ? `${formatDuration(worked)} / ${formatDuration(estimated)}`
            : formatDuration(worked),
      },
    ];
  });

  protected readonly statusShares = computed(() =>
    shares(
      (this.summary()?.by_status ?? []).map(({ status, tasks }) => ({
        name: status?.name ?? this.text('interface.project.noStatus'),
        value: tasks,
      })),
      this.text('interface.reports.others'),
    ),
  );

  protected readonly typeShares = computed(() =>
    Object.entries(this.summary()?.by_type ?? {}).map(([type, tasks]) => ({
      name: this.text(`interface.task.types.${type}`),
      value: tasks ?? 0,
    })),
  );

  protected readonly weeks = computed(() => {
    const weeks = this.summary()?.weeks ?? [];
    return {
      names: weeks.map(({ start_date }) => this.day(start_date)),
      series: [
        { name: this.text('interface.reports.created'), values: weeks.map(({ created }) => created) },
        { name: this.text('interface.reports.finished'), values: weeks.map(({ completed }) => completed) },
      ],
    };
  });

  protected readonly people = computed(() => {
    const people = [...(this.summary()?.by_assignee ?? [])]
      .sort((one, other) => other.open_tasks - one.open_tasks)
      .slice(0, MOST_PEOPLE);
    return {
      names: people.map(({ user }) => user?.display_name ?? this.text('interface.task.nobody')),
      series: [
        { name: this.text('interface.reports.openTasks'), values: people.map(({ open_tasks }) => open_tasks) },
        ...(this.space.inPoints()
          ? [{ name: this.text('interface.reports.openPoints'), values: people.map(({ open_points }) => open_points) }]
          : []),
      ],
    };
  });

  protected readonly velocity = computed(() => {
    const sprints = velocityOf(this.loaded()?.sprints ?? [], this.space.inPoints());
    return {
      names: sprints.map(({ name }) => name),
      series: [
        { name: this.text('interface.reports.committed'), values: sprints.map(({ committed }) => committed) },
        { name: this.text('interface.reports.delivered'), values: sprints.map(({ completed }) => completed) },
      ],
    };
  });

  /** The sprints with a burndown: those that have started, the newest first. */
  protected readonly started = computed(() =>
    (this.loaded()?.sprints ?? [])
      .filter(({ state }) => state !== SprintStateEnum.PLANNED)
      .sort((one, other) => (other.start_date ?? '').localeCompare(one.start_date ?? '')),
  );
  protected readonly sprintOptions = computed(() => this.started().map(({ id, name }) => ({ value: id, label: name })));
  private readonly sprintId = linkedSignal(() => this.started()[0]?.id ?? '');
  protected readonly sprint = controlOf(this.sprintId, id => this.sprintId.set(id));

  protected readonly burndownResource = rxResource({
    params: () => this.sprintId() || undefined,
    stream: ({ params }) => this.sprintsApi.getBurndown(params),
  });
  private readonly burndownLoaded = latest(this.burndownResource);

  /** The points left by day; the tasks left in a sprint without points. */
  protected readonly burndown = computed(() => {
    const burndown = this.burndownLoaded();
    if (!burndown) {
      return undefined;
    }
    const { days, total_points, total_tasks } = burndown;
    const inPoints = this.space.inPoints() && total_points > 0;
    return {
      inPoints,
      names: days.map(({ date }) => this.day(date)),
      series: [
        {
          name: this.text('interface.reports.left'),
          values: days.map(day => (inPoints ? day.remaining_points : day.remaining_tasks)),
        },
        {
          name: this.text('interface.reports.ideal'),
          values: idealLine(inPoints ? total_points : total_tasks, days.length),
        },
      ],
    };
  });

  constructor() {
    refreshable(this.resource);
  }

  protected percent(part: number, whole: number): number {
    return whole === 0 ? 0 : Math.round((part / whole) * 100);
  }

  private day(date: string): string {
    return formatDate(date, 'shortDay', this.language.locale());
  }

  private text(key: string): string {
    return this.translate.instant(key);
  }
}
