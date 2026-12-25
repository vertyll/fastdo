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
import { formatDuration } from '../shared/utils/duration';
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
    return [
      { key: 'interface.reports.completed', value: `${summary.completed} / ${summary.total}` },
      ...(this.space.inPoints()
        ? [{ key: 'interface.reports.points', value: `${summary.completedPoints} / ${summary.totalPoints}` }]
        : []),
      { key: 'interface.reports.overdue', value: String(summary.overdue) },
      {
        key: 'interface.reports.time',
        value:
          !this.space.inPoints() && summary.estimateMinutes
            ? `${formatDuration(summary.workedMinutes)} / ${formatDuration(summary.estimateMinutes)}`
            : formatDuration(summary.workedMinutes),
      },
    ];
  });

  protected readonly statusShares = computed(() =>
    shares(
      (this.summary()?.byStatus ?? []).map(({ name, tasks }) => ({
        name: name ?? this.text('interface.project.no_status'),
        value: tasks,
      })),
      this.text('interface.reports.others'),
    ),
  );

  protected readonly typeShares = computed(() =>
    Object.entries(this.summary()?.byType ?? {}).map(([type, tasks]) => ({
      name: this.text(`interface.task.types.${type.toLowerCase()}`),
      value: tasks ?? 0,
    })),
  );

  protected readonly weeks = computed(() => {
    const weeks = this.summary()?.weeks ?? [];
    return {
      names: weeks.map(({ startsOn }) => this.day(startsOn)),
      series: [
        { name: this.text('interface.reports.created'), values: weeks.map(({ created }) => created) },
        { name: this.text('interface.reports.finished'), values: weeks.map(({ completed }) => completed) },
      ],
    };
  });

  protected readonly people = computed(() => {
    const people = [...(this.summary()?.byAssignee ?? [])]
      .sort((one, other) => other.openTasks - one.openTasks)
      .slice(0, MOST_PEOPLE);
    return {
      names: people.map(({ user }) => user?.displayName ?? this.text('interface.task.nobody')),
      series: [
        { name: this.text('interface.reports.open_tasks'), values: people.map(({ openTasks }) => openTasks) },
        ...(this.space.inPoints()
          ? [{ name: this.text('interface.reports.open_points'), values: people.map(({ openPoints }) => openPoints) }]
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
      .sort((one, other) => (other.startsOn ?? '').localeCompare(one.startsOn ?? '')),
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
    const { days, totalPoints, totalTasks } = burndown;
    const inPoints = this.space.inPoints() && totalPoints > 0;
    return {
      inPoints,
      names: days.map(({ date }) => this.day(date)),
      series: [
        {
          name: this.text('interface.reports.left'),
          values: days.map(day => (inPoints ? day.remainingPoints : day.remainingTasks)),
        },
        {
          name: this.text('interface.reports.ideal'),
          values: idealLine(inPoints ? totalPoints : totalTasks, days.length),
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
