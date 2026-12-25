import { Component, computed, inject, linkedSignal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiAlert } from '@vertyll/ui/alert';
import { UiBadge } from '@vertyll/ui/badge';
import { UiButton } from '@vertyll/ui/button';
import { UiEmptyState } from '@vertyll/ui/empty-state';
import { UiPageHeader } from '@vertyll/ui/layout';
import { UiLoading } from '@vertyll/ui/loading';
import { UiScrollArea } from '@vertyll/ui/scroll-area';
import {
  UiSortable,
  UiSortableGroup,
  UiSortableHandle,
  UiSortableItem,
  UiSortMove,
  UiSortPlace,
} from '@vertyll/ui/sortable';
import { addDays, today } from '@vertyll/ui/utilities';
import { map, switchMap } from 'rxjs';
import { BoardSkeleton } from './components/board-skeleton';
import { ProjectStatus } from '../project/defs/project.defs';
import { ProjectSpace } from '../project/project-space';
import { ColorLabel } from '../shared/components/color-label';
import { LoadFailed } from '../shared/components/load-failed';
import { TaskTypeEnum } from '../shared/enums/task-type.enum';
import { AppDatePipe } from '../shared/pipes/app-date-pipe';
import { EstimatePipe } from './pipes/estimate-pipe';
import { Language } from '../shared/services/language';
import { latest } from '../shared/utils/latest';
import { keepFilters } from '../shared/utils/list-query';
import { TaskCard } from './components/task-card';
import { TaskFilterBar } from './components/task-filter-bar';
import { SprintApi } from './data-access/sprint-api';
import { TasksApi } from './data-access/tasks-api';
import { SprintStateEnum } from './defs/sprint.defs';
import { TaskListItem, TaskSortFieldEnum } from './defs/task.defs';
import { SprintDialogs } from './sprint-dialogs';
import { groupTasks, NONE, placeTask, taskAfter, TaskGroup } from './utils/board';
import { estimatesOf } from './utils/estimates';
import { taskFilters } from './utils/task-filters';
import { referenceTo } from '../shared/utils/object-reference';

/** How long a finished task stays on a board without a sprint. */
const DONE_SHOWN_FOR_DAYS = 14;

/** More tasks than fit on any board; past it the page says that not all are shown. */
const MOST_TASKS = 500;

/** The tasks of a status, or of none. */
interface BoardColumn extends TaskGroup {
  readonly id: string;
  readonly name: string;
  readonly language: string | null;
  readonly color: string | null;
  readonly estimate: number;
}

/**
 * The board: the tasks of the sprint that runs, or, in a project without one, all that are not in a sprint, in a column
 * for each status.
 */
@Component({
  selector: 'app-board-page',
  imports: [
    BoardSkeleton,
    AppDatePipe,
    ColorLabel,
    EstimatePipe,
    LoadFailed,
    RouterLink,
    TaskCard,
    TaskFilterBar,
    TranslatePipe,
    UiAlert,
    UiBadge,
    UiButton,
    UiEmptyState,
    UiLoading,
    UiPageHeader,
    UiScrollArea,
    UiSortable,
    UiSortableGroup,
    UiSortableHandle,
    UiSortableItem,
  ],
  templateUrl: './board-page.html',
  styleUrl: './board-page.css',
})
export class BoardPage {
  private readonly tasksApi = inject(TasksApi);
  private readonly sprintsApi = inject(SprintApi);
  private readonly language = inject(Language);
  private readonly translate = inject(TranslateService);
  private readonly sprintDialogs = inject(SprintDialogs);

  protected readonly space = inject(ProjectSpace);
  protected readonly filters = taskFilters();

  protected readonly board = rxResource({
    params: () => ({ projectId: this.space.projectId(), language: this.language.current() }),
    stream: ({ params: { projectId } }) =>
      this.sprintsApi.getAll(projectId).pipe(
        switchMap(sprints => {
          const sprint = sprints.find(({ state }) => state === SprintStateEnum.ACTIVE) ?? null;
          return this.tasksApi
            .getAllByProjectId(projectId, {
              ...(sprint
                ? { sprintId: sprint.id }
                : { unplanned: true, completedSince: `${addDays(today(), -DONE_SHOWN_FOR_DAYS)}T00:00:00Z` }),
              sortBy: TaskSortFieldEnum.RANK,
              sortDescending: false,
              page: 0,
              size: MOST_TASKS,
            })
            .pipe(map(({ items, pagination }) => ({ sprint, sprints, items, cut: pagination.hasMore })));
        }),
      ),
  });
  protected readonly loaded = latest(this.board);
  protected readonly sprint = computed(() => this.loaded()?.sprint ?? null);

  /** The tasks as they are on the page: one that was moved is in its place before the server has answered. */
  protected readonly tasks = linkedSignal<readonly TaskListItem[]>(() =>
    (this.loaded()?.items ?? []).filter(task => task.type !== TaskTypeEnum.EPIC),
  );

  protected readonly columns = computed(() => {
    const statuses = this.space.statuses();
    const known = new Set(statuses.map(status => status.id));
    const keys = statuses.map(status => status.id);
    const keyOf = (task: TaskListItem): string => (task.status && known.has(task.status.id) ? task.status.id : NONE);
    const all = groupTasks(this.tasks(), keys, keyOf);
    const fits = this.filters.fits();
    const columnOf = (id: string, status?: ProjectStatus): BoardColumn => {
      const tasks = all[id] ?? [];
      const seen = tasks.filter(fits);
      return {
        id,
        name: status?.name ?? '',
        language: status?.language ?? null,
        color: status?.color ?? null,
        all: tasks,
        seen,
        estimate: estimatesOf(seen, this.space.unit()),
      };
    };
    const withoutStatus = all[NONE]?.length || !statuses.length ? [columnOf(NONE)] : [];
    return [...withoutStatus, ...statuses.map(status => columnOf(status.id, status))];
  });

  protected readonly positionText = ({ list, index }: UiSortPlace, count: number): string =>
    this.translate.instant('interface.board.placed', {
      place: index + 1,
      count,
      column:
        this.columns().find(column => column.id === list)?.name || this.translate.instant('interface.project.noStatus'),
    });

  constructor() {
    keepFilters('board');
  }

  protected move({ from, to }: UiSortMove): void {
    const columns = this.columns();
    const source = columns.find(column => column.id === from.list);
    const target = columns.find(column => column.id === to.list);
    const task = source?.seen[from.index];
    if (!task || !target) {
      return;
    }
    const before = taskAfter(task, target, to.index);
    const status = this.space.statuses().find(({ id }) => id === target.id) ?? null;
    this.tasks.update(tasks => placeTask(tasks, { ...task, status }, before));
    this.tasksApi
      .place(
        task.id,
        { status: referenceTo(status?.id ?? null), sprint: task.sprint, before: referenceTo(before?.id ?? null) },
        task.version,
      )
      .subscribe({
        next: ({ version, completedAt }) => this.patch(task.id, { version, completedAt }),
        error: () => this.board.reload(),
      });
  }

  /** Puts into the page what the server changed of a task. */
  protected patch(id: string, change: Partial<TaskListItem>): void {
    this.tasks.update(tasks => tasks.map(task => (task.id === id ? { ...task, ...change } : task)));
  }

  protected async completeSprint(): Promise<void> {
    const { sprint, sprints } = this.loaded() ?? {};
    if (sprint && sprints && (await this.sprintDialogs.complete(sprint, sprints, this.tasks(), this.space.unit()))) {
      this.board.reload();
    }
  }
}
