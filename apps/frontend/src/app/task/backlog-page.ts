import { Component, computed, inject, linkedSignal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroEllipsisVertical } from '@ng-icons/heroicons/outline';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiBadge } from '@vertyll/ui/badge';
import { UiButton } from '@vertyll/ui/button';
import { UiPageHeader } from '@vertyll/ui/layout';
import { UiList, UiListItem } from '@vertyll/ui/list';
import { UiLoading } from '@vertyll/ui/loading';
import { UiMenu, UiMenuItem, UiMenuTrigger } from '@vertyll/ui/menu';
import {
  UiSortable,
  UiSortableGroup,
  UiSortableHandle,
  UiSortableItem,
  UiSortMove,
  UiSortPlace,
} from '@vertyll/ui/sortable';
import { forkJoin, map, Observable, switchMap } from 'rxjs';
import { ProjectSpace } from '../project/project-space';
import { LoadFailed } from '../shared/components/load-failed';
import { TaskPriorityEnum } from '../shared/enums/task-priority.enum';
import { TaskTypeEnum } from '../shared/enums/task-type.enum';
import { AppDatePipe } from '../shared/pipes/app-date-pipe';
import { EstimatePipe } from './pipes/estimate-pipe';
import { Confirmations } from '../shared/services/confirmations';
import { Language } from '../shared/services/language';
import { Messages } from '../shared/services/messages';
import { latest } from '../shared/utils/latest';
import { keepFilters } from '../shared/utils/list-query';
import { QuickTask } from './components/quick-task';
import { TaskFilterBar } from './components/task-filter-bar';
import { TaskRow } from './components/task-row';
import { SprintApi } from './data-access/sprint-api';
import { TasksApi } from './data-access/tasks-api';
import { Sprint, SprintStateEnum } from './defs/sprint.defs';
import { GetAllTasksSearchParams, TaskListItem, TaskSortFieldEnum } from './defs/task.defs';
import { SprintDialogs } from './sprint-dialogs';
import { groupTasks, NONE, placeTask, taskAfter, TaskGroup } from './utils/board';
import { estimatesOf } from './utils/estimates';
import { taskFilters } from './utils/task-filters';
import { wholeList } from '../shared/utils/whole-list';
import { referenceTo } from '../shared/utils/object-reference';

const MOST_TASKS = 500;

/** The tasks of a sprint, or of none. */
interface BacklogList extends TaskGroup {
  readonly id: string;
  readonly sprint: Sprint | null;
  readonly estimate: number;
}

/** The work ahead: the sprints that run or are planned, and under them all that is in none. */
@Component({
  selector: 'app-backlog-page',
  imports: [
    AppDatePipe,
    EstimatePipe,
    LoadFailed,
    NgIconComponent,
    QuickTask,
    TaskFilterBar,
    TaskRow,
    TranslatePipe,
    UiBadge,
    UiButton,
    UiList,
    UiListItem,
    UiLoading,
    UiMenu,
    UiMenuItem,
    UiMenuTrigger,
    UiPageHeader,
    UiSortable,
    UiSortableGroup,
    UiSortableHandle,
    UiSortableItem,
  ],
  viewProviders: [provideIcons({ heroEllipsisVertical })],
  templateUrl: './backlog-page.html',
  styleUrl: './backlog-page.css',
})
export class BacklogPage {
  private readonly tasksApi = inject(TasksApi);
  private readonly sprintsApi = inject(SprintApi);
  private readonly language = inject(Language);
  private readonly translate = inject(TranslateService);
  private readonly dialogs = inject(SprintDialogs);
  private readonly confirmations = inject(Confirmations);
  private readonly messages = inject(Messages);

  protected readonly space = inject(ProjectSpace);
  protected readonly filters = taskFilters();
  protected readonly states = SprintStateEnum;

  protected readonly backlog = rxResource({
    params: () => ({ projectId: this.space.projectId(), language: this.language.current() }),
    stream: ({ params: { projectId } }) =>
      this.sprintsApi.getAll(projectId).pipe(
        switchMap(all => {
          const sprints = openSprints(all);
          return forkJoin([
            ...sprints.map(sprint => this.load(projectId, { sprint_id: sprint.id })),
            // What was finished without a sprint is no longer ahead.
            this.load(projectId, { unplanned: true, completed_since: new Date().toISOString() }),
          ]).pipe(map(lists => ({ sprints, tasks: lists.flat() })));
        }),
      ),
  });
  protected readonly loaded = latest(this.backlog);

  protected readonly tasks = linkedSignal<readonly TaskListItem[]>(() =>
    (this.loaded()?.tasks ?? []).filter(task => task.type !== TaskTypeEnum.EPIC),
  );

  protected readonly lists = computed(() => {
    const sprints = this.loaded()?.sprints ?? [];
    const all = groupTasks(this.tasks(), [...sprints.map(({ id }) => id), NONE], task => task.sprint?.id ?? NONE);
    const fits = this.filters.fits();
    const listOf = (id: string, sprint: Sprint | null): BacklogList => {
      const seen = all[id].filter(fits);
      return { id, sprint, all: all[id], seen, estimate: estimatesOf(seen, this.space.unit()) };
    };
    return [...sprints.map(sprint => listOf(sprint.id, sprint)), listOf(NONE, null)];
  });

  /** Only one sprint runs at a time. */
  protected readonly running = computed(() =>
    this.loaded()?.sprints.some(({ state }) => state === SprintStateEnum.ACTIVE),
  );

  protected readonly positionText = ({ list, index }: UiSortPlace, count: number): string =>
    this.translate.instant('interface.board.placed', { place: index + 1, count, column: this.nameOf(list) });

  constructor() {
    keepFilters('backlog');
  }

  protected async move({ from, to }: UiSortMove): Promise<void> {
    const lists = this.lists();
    const task = lists.find(({ id }) => id === from.list)?.seen[from.index];
    const target = lists.find(({ id }) => id === to.list);
    if (!task || !target) {
      return;
    }
    const before = taskAfter(task, target, to.index);
    const sprint = referenceTo(target.sprint?.id ?? null);
    const source = lists.find(({ id }) => id === from.list)?.sprint ?? null;
    if (!(await this.dialogs.confirmScope(source, target.sprint, task, this.space.unit()))) {
      return;
    }
    this.tasks.update(tasks => placeTask(tasks, { ...task, sprint }, before));
    this.tasksApi
      .place(
        task.id,
        { status: referenceTo(task.status?.id ?? null), sprint, before: referenceTo(before?.id ?? null) },
        task.version,
      )
      .subscribe({
        next: ({ version }) => {
          this.patch(task.id, { version });
          if (sprint?.id !== task.sprint?.id) {
            this.messages.success('interface.sprint.taskMoved', { name: this.nameOf(target.id) });
          }
        },
        error: () => this.backlog.reload(),
      });
  }

  /** Puts into the page what the server changed of a task. */
  protected patch(id: string, change: Partial<TaskListItem>): void {
    this.tasks.update(tasks => tasks.map(task => (task.id === id ? { ...task, ...change } : task)));
  }

  /** Adds a task by its name only, at the end of a list, with the project's first status. */
  protected add(name: string, sprint: Sprint | null): void {
    this.tasksApi
      .add(this.space.projectId(), {
        name,
        priority: TaskPriorityEnum.MEDIUM,
        sprint: referenceTo(sprint?.id ?? null),
        status: referenceTo(this.space.statuses()[0]?.id ?? null),
      })
      .subscribe({ next: () => this.backlog.reload(), error: () => {} });
  }

  protected async createSprint(): Promise<void> {
    this.reloadIf(await this.dialogs.create(this.space.projectId()));
  }

  protected async edit(sprint: Sprint): Promise<void> {
    this.reloadIf(await this.dialogs.edit(sprint));
  }

  protected async start(sprint: Sprint): Promise<void> {
    this.reloadIf(await this.dialogs.start(sprint));
  }

  protected async complete(sprint: Sprint, tasks: readonly TaskListItem[]): Promise<void> {
    this.reloadIf(await this.dialogs.complete(sprint, this.loaded()?.sprints ?? [], tasks, this.space.unit()));
  }

  protected async remove(sprint: Sprint): Promise<void> {
    if (
      await this.confirmations.destructive('interface.sprint.delete', 'interface.sprint.deleteText', {
        name: sprint.name,
      })
    ) {
      this.sprintsApi.delete(sprint).subscribe({
        next: () => {
          this.messages.success('interface.sprint.deleted');
          this.backlog.reload();
        },
        error: () => {},
      });
    }
  }

  private nameOf(list: string): string {
    const sprint = this.loaded()?.sprints.find(({ id }) => id === list);
    return sprint?.name ?? this.translate.instant('interface.backlog.title');
  }

  private reloadIf(changed: boolean): void {
    if (changed) {
      this.backlog.reload();
    }
  }

  private load(projectId: string, narrowed: GetAllTasksSearchParams): Observable<TaskListItem[]> {
    return wholeList(MOST_TASKS, (offset, limit) =>
      this.tasksApi.getAllByProjectId(projectId, { ...narrowed, sort: TaskSortFieldEnum.RANK, offset, limit }),
    ).pipe(map(({ items }) => items));
  }
}

/** The sprints not completed yet, the one that runs first. */
function openSprints(sprints: readonly Sprint[]): readonly Sprint[] {
  const inState = (state: SprintStateEnum): Sprint[] => sprints.filter(sprint => sprint.state === state);
  return [...inState(SprintStateEnum.ACTIVE), ...inState(SprintStateEnum.PLANNED)];
}
