import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroAdjustmentsHorizontal, heroEllipsisVertical } from '@ng-icons/heroicons/outline';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { arranged, type UiArrangeItem, UiArrangeTrigger } from '@vertyll/ui/arrange-list';
import { UiBadge } from '@vertyll/ui/badge';
import { UiButton } from '@vertyll/ui/button';
import { UiCheckbox } from '@vertyll/ui/choice';
import { UiEmptyState } from '@vertyll/ui/empty-state';
import { UiFilter, UiFilterBar } from '@vertyll/ui/filter';
import { UiLoading } from '@vertyll/ui/loading';
import { UiMenu, UiMenuItem, UiMenuTrigger } from '@vertyll/ui/menu';
import { querySignal } from '@vertyll/ui/router';
import { UiScrollArea } from '@vertyll/ui/scroll-area';
import {
  rowSelection,
  UiTable,
  UiTableActions,
  UiTableBar,
  UiTableCell,
  UiTableRow,
  UiTableSort,
  UiTableSticky,
} from '@vertyll/ui/table';
import { UiTooltip } from '@vertyll/ui/tooltip';
import { today } from '@vertyll/ui/utilities';
import { RowsSkeleton } from '../shared/components/rows-skeleton';
import { ProjectSpace } from '../project/project-space';
import { ColorLabel } from '../shared/components/color-label';
import { LoadFailed } from '../shared/components/load-failed';
import { Paginator } from '../shared/components/paginator';
import { SearchField } from '../shared/components/search-field';
import { TaskPermissionEnum } from '../shared/enums/task-permission.enum';
import { TaskPriorityEnum } from '../shared/enums/task-priority.enum';
import { TaskTypeEnum } from '../shared/enums/task-type.enum';
import { AppDatePipe } from '../shared/pipes/app-date-pipe';
import { DurationPipe } from '../shared/pipes/duration-pipe';
import { EstimatePipe } from './pipes/estimate-pipe';
import { Confirmations } from '../shared/services/confirmations';
import { Language } from '../shared/services/language';
import { Messages } from '../shared/services/messages';
import { refreshable } from '../shared/services/page-refresh';
import { latest } from '../shared/utils/latest';
import { customOrder } from '../shared/utils/custom-order';
import { keepFilters, keepWithinPages, pageQuery, sortQuery } from '../shared/utils/list-query';
import { TaskAssignees } from './components/task-assignees';
import { TaskType } from './components/task-type';
import { ProjectPlans } from './data-access/project-plan';
import { TasksApi } from './data-access/tasks-api';
import { TaskListItem, TaskSortFieldEnum } from './defs/task.defs';
import { estimateOf } from './utils/estimates';
import { isOverdue, PRIORITY_TONES } from './utils/task-looks';
import { WorkLogDialogs } from './work-log-dialogs';
import { translatedOptions } from '../shared/utils/translated-options';

/** The columns the server sorts by, under the names they have in the address. */
const SORT_FIELDS: Record<string, TaskSortFieldEnum> = {
  name: TaskSortFieldEnum.NAME,
  priority: TaskSortFieldEnum.PRIORITY,
  due: TaskSortFieldEnum.DUE_DATE,
  updated: TaskSortFieldEnum.UPDATED_AT,
};

/** A column a person puts in its place or hides; the name of the task always shows. */
interface Column extends UiArrangeItem {
  readonly number?: boolean;
}

const COLUMNS: readonly { readonly id: string; readonly key: string; readonly number?: boolean }[] = [
  { id: 'name', key: 'interface.task.name' },
  { id: 'status', key: 'interface.task.status' },
  { id: 'priority', key: 'interface.task.priority' },
  { id: 'assignees', key: 'interface.task.assignees' },
  { id: 'estimate', key: 'interface.task.estimateShort', number: true },
  { id: 'time', key: 'interface.task.time', number: true },
  { id: 'due', key: 'interface.task.dueDate' },
  { id: 'updated', key: 'interface.task.dateModification' },
];

/** Every task of a project, in a table. */
@Component({
  selector: 'app-task-list-page',
  imports: [
    RowsSkeleton,
    AppDatePipe,
    ColorLabel,
    DurationPipe,
    EstimatePipe,
    LoadFailed,
    NgIconComponent,
    Paginator,
    RouterLink,
    SearchField,
    TaskAssignees,
    TaskType,
    TranslatePipe,
    UiArrangeTrigger,
    UiBadge,
    UiButton,
    UiCheckbox,
    UiEmptyState,
    UiFilter,
    UiFilterBar,
    UiLoading,
    UiMenu,
    UiMenuItem,
    UiMenuTrigger,
    UiScrollArea,
    UiTable,
    UiTableActions,
    UiTableBar,
    UiTableCell,
    UiTableRow,
    UiTableSort,
    UiTableSticky,
    UiTooltip,
  ],
  viewProviders: [provideIcons({ heroAdjustmentsHorizontal, heroEllipsisVertical })],
  templateUrl: './task-list-page.html',
  styleUrl: './task-list-page.css',
})
export class TaskListPage {
  private readonly api = inject(TasksApi);
  private readonly plans = inject(ProjectPlans);
  private readonly translate = inject(TranslateService);
  private readonly language = inject(Language);
  private readonly confirmations = inject(Confirmations);
  private readonly messages = inject(Messages);
  private readonly workLogs = inject(WorkLogDialogs);

  protected readonly space = inject(ProjectSpace);
  protected readonly tones = PRIORITY_TONES;

  protected readonly find = querySignal('find', { replaceUrl: true });
  protected readonly status = querySignal('status');
  protected readonly type = querySignal('type', { isValid: value => value in TaskTypeEnum });
  protected readonly priority = querySignal('priority', { isValid: value => value in TaskPriorityEnum });
  protected readonly assignee = querySignal('assignee');
  protected readonly category = querySignal('category');
  protected readonly epic = querySignal('epic');
  protected readonly sprint = querySignal('sprint');
  protected readonly sorting = sortQuery(Object.keys(SORT_FIELDS));
  protected readonly paging = pageQuery();

  private readonly narrowings = [
    this.find,
    this.status,
    this.type,
    this.priority,
    this.assignee,
    this.category,
    this.epic,
    this.sprint,
  ];
  protected readonly narrowed = computed(() => this.narrowings.some(value => value() !== ''));

  protected readonly filterOrder = customOrder('task_list_filters');
  protected readonly columnOrder = customOrder('task_list_columns');

  protected readonly allColumns = computed<readonly Column[]>(() =>
    COLUMNS.map(({ id, key, number }) => ({
      id,
      label: this.translate.instant(key),
      number,
      required: id === 'name',
    })),
  );
  protected readonly columns = computed(() =>
    arranged(this.allColumns(), this.columnOrder()).filter(({ hidden }) => !hidden),
  );

  protected readonly plan = rxResource({
    params: () => this.space.projectId(),
    stream: ({ params }) => this.plans.get(params),
  });

  protected readonly filters = computed(() => {
    const plan = this.plan.hasValue() ? this.plan.value() : { epics: [], sprints: [] };
    return [
      {
        key: 'interface.task.status',
        chosen: this.status,
        options: this.space.statuses().map(({ id, name }) => ({ value: id, label: name })),
      },
      {
        key: 'interface.task.type',
        chosen: this.type,
        options: translatedOptions(this.translate, 'interface.task.types', Object.values(TaskTypeEnum)),
      },
      {
        key: 'interface.task.priority',
        chosen: this.priority,
        options: translatedOptions(this.translate, 'interface.task.priorities', Object.values(TaskPriorityEnum)),
      },
      {
        key: 'interface.task.assignee',
        chosen: this.assignee,
        options: this.space.people(),
      },
      {
        key: 'interface.task.category',
        chosen: this.category,
        options: this.space.categories().map(({ id, name }) => ({ value: id, label: name })),
      },
      {
        key: 'interface.task.epic',
        chosen: this.epic,
        options: plan.epics.map(({ id, name }) => ({ value: id, label: name })),
      },
      {
        key: 'interface.task.sprint',
        chosen: this.sprint,
        options: plan.sprints.map(({ id, name }) => ({ value: id, label: name })),
      },
    ];
  });

  protected readonly resource = rxResource({
    params: () => {
      const sort = this.sorting.sort();
      return {
        projectId: this.space.projectId(),
        language: this.language.current(),
        search: {
          ...(this.find() && { searchTerm: this.find() }),
          ...(this.status() && { statusId: this.status() }),
          ...(this.type() && { type: this.type() as TaskTypeEnum }),
          ...(this.priority() && { priority: this.priority() as TaskPriorityEnum }),
          ...(this.assignee() && { assigneeId: this.assignee() }),
          ...(this.category() && { categoryId: this.category() }),
          ...(this.epic() && { epicId: this.epic() }),
          ...(this.sprint() && { sprintId: this.sprint() }),
          sortBy: sort ? SORT_FIELDS[sort.column] : TaskSortFieldEnum.CREATED_AT,
          sortDescending: sort ? sort.direction === 'descending' : true,
          page: this.paging.page() - 1,
          size: this.paging.size(),
        },
      };
    },
    stream: ({ params }) => this.api.getAllByProjectId(params.projectId, params.search),
  });
  protected readonly page = latest(this.resource);
  protected readonly tasks = computed(() => this.page()?.items ?? []);

  protected readonly selection = rowSelection(computed(() => this.tasks().map(({ id }) => id)));
  protected readonly logs = computed(() => this.space.can(TaskPermissionEnum.LOG_WORK));

  constructor() {
    refreshable(this.resource);
    keepFilters('tasks');
    keepWithinPages(
      this.paging,
      computed(() => this.page()?.pagination.totalPages ?? 0),
    );
  }

  /** Narrows the list by one filter, and goes back to its first page. */
  protected choose(filter: { set(value: string): void }, value: string): void {
    filter.set(value);
    this.paging.set(1);
  }

  protected sortable(column: string): boolean {
    return column in SORT_FIELDS;
  }

  protected overdue(task: TaskListItem): boolean {
    return isOverdue(task.dueDate, task.completedAt !== null, today());
  }

  protected estimate(task: TaskListItem): number | null {
    return estimateOf(task, this.space.unit());
  }

  protected async logWork(task: TaskListItem): Promise<void> {
    if (await this.workLogs.log(task.id, this.space.workLogRules())) {
      this.resource.reload();
    }
  }

  protected async delete(task: TaskListItem): Promise<void> {
    if (
      await this.confirmations.destructive('interface.task.deleteTask', 'interface.task.deleteText', {
        name: task.name,
      })
    ) {
      this.api.delete(task.id, task.version).subscribe({ next: () => this.afterDeletion(1), error: () => {} });
    }
  }

  protected async deleteSelected(): Promise<void> {
    const ids = [...this.selection.ids()];
    if (
      await this.confirmations.destructive('interface.task.deleteTasks', 'interface.task.deleteManyText', {
        count: ids.length,
      })
    ) {
      this.api.batchDelete(ids).subscribe({ next: count => this.afterDeletion(count), error: () => {} });
    }
  }

  private afterDeletion(count: number): void {
    this.messages.success('interface.task.deleted', { count });
    this.resource.reload();
  }
}
