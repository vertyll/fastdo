import { Component, computed, inject, input } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiFilter, UiFilterBar } from '@vertyll/ui/filter';
import { UiTooltip } from '@vertyll/ui/tooltip';
import { ProjectSpace } from '../../project/project-space';
import { Avatar } from '../../shared/components/avatar';
import { SearchField } from '../../shared/components/search-field';
import { TaskPriorityEnum } from '../../shared/enums/task-priority.enum';
import { TaskListItem } from '../defs/task.defs';
import { TaskFilters, WITHOUT, YES } from '../utils/task-filters';
import { WORK_TYPES } from '../utils/task-looks';
import { customOrder } from '../../shared/utils/custom-order';
import { translatedOptions } from '../../shared/utils/translated-options';

/** More faces than this would push the button of the filters to another line. */
const MOST_FACES = 5;

/** The bar above a board or a backlog that narrows its tasks. */
@Component({
  selector: 'app-task-filters',
  imports: [Avatar, SearchField, TranslatePipe, UiFilter, UiFilterBar, UiTooltip],
  templateUrl: './task-filter-bar.html',
  styleUrl: './task-filter-bar.css',
})
export class TaskFilterBar {
  private readonly space = inject(ProjectSpace);
  private readonly translate = inject(TranslateService);

  public readonly filters = input.required<TaskFilters>();

  /** The tasks that are narrowed; the epics to choose from are theirs. */
  public readonly tasks = input.required<readonly TaskListItem[]>();

  protected readonly order = customOrder('task_filters');

  protected readonly people = computed(() => [
    { value: WITHOUT, label: this.translate.instant('interface.task.nobody') },
    ...this.space.people(),
  ]);

  /** The members with a task here, the signed-in person first; the others are in the list of the filter. */
  protected readonly faces = computed(() => {
    const own = this.space.details()?.current_user.id;
    const people = new Map(this.tasks().flatMap(({ assignees }) => assignees.map(person => [person.id, person])));
    return [...people.values()]
      .sort((one, other) => Number(other.id === own) - Number(one.id === own))
      .slice(0, MOST_FACES);
  });

  protected readonly lists = computed(() => {
    const { epics, types, priorities, categories } = this.filters();
    const inUse = new Map(this.tasks().flatMap(({ epic }) => (epic ? [[epic.id, epic.name] as const] : [])));
    return [
      {
        name: 'priorities',
        label: 'interface.task.priority',
        chosen: priorities,
        options: translatedOptions(this.translate, 'interface.task.priorities', Object.values(TaskPriorityEnum)),
      },
      {
        name: 'types',
        label: 'interface.task.type',
        chosen: types,
        options: translatedOptions(this.translate, 'interface.task.types', WORK_TYPES),
      },
      {
        name: 'epics',
        label: 'interface.task.epic',
        chosen: epics,
        options: [
          { value: WITHOUT, label: this.translate.instant('interface.task.noEpic') },
          ...[...inUse].map(([value, label]) => ({ value, label })),
        ],
      },
      {
        name: 'categories',
        label: 'interface.task.category',
        chosen: categories,
        options: this.space.categories().map(({ id, name }) => ({ value: id, label: name })),
      },
    ].filter(({ options }) => options.length > 0);
  });

  protected readonly due = computed(() => [{ value: YES, label: this.translate.instant('interface.task.overdue') }]);

  protected toggle(id: string): void {
    this.filters().assignees.update(ids => (ids.includes(id) ? ids.filter(one => one !== id) : [...ids, id]));
  }
}
