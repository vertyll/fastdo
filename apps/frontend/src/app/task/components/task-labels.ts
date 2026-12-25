import { Component, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroChevronDown } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiBadge } from '@vertyll/ui/badge';
import { UiCheckbox, UiChoice } from '@vertyll/ui/choice';
import { UiMenu, UiMenuItem, UiMenuTrigger } from '@vertyll/ui/menu';
import { UiPopover, UiPopoverTrigger } from '@vertyll/ui/popover';
import { UiScrollArea } from '@vertyll/ui/scroll-area';
import { ProjectSpace } from '../../project/project-space';
import { ColorLabel } from '../../shared/components/color-label';
import { SearchField } from '../../shared/components/search-field';
import { TaskPriorityEnum } from '../../shared/enums/task-priority.enum';
import { TaskTypeEnum } from '../../shared/enums/task-type.enum';
import { TasksApi } from '../data-access/tasks-api';
import { Task, TaskCategoryView, UpdateTaskPayload } from '../defs/task.defs';
import { PRIORITY_TONES, WORK_TYPES } from '../utils/task-looks';
import { payloadOf } from '../utils/task-payload';
import { TaskType } from './task-type';
import { toggled } from '../../shared/utils/toggled';
import { referencesTo } from '../../shared/utils/object-reference';

/** So many categories are seen at a glance, without a search. */
const FEW = 7;

/**
 * The type, the priority and the categories of a task. One who plans the work changes each where it stands: the type
 * and the priority at once, the categories when their panel closes.
 */
@Component({
  selector: 'app-task-labels',
  imports: [
    ColorLabel,
    NgIconComponent,
    SearchField,
    TaskType,
    TranslatePipe,
    UiBadge,
    UiCheckbox,
    UiChoice,
    UiMenu,
    UiMenuItem,
    UiMenuTrigger,
    UiPopover,
    UiPopoverTrigger,
    UiScrollArea,
  ],
  viewProviders: [provideIcons({ heroChevronDown })],
  templateUrl: './task-labels.html',
  styleUrl: './task-labels.css',
})
export class TaskLabels {
  private readonly api = inject(TasksApi);
  private readonly space = inject(ProjectSpace);

  public readonly task = input.required<Task>();
  public readonly categories = input.required<readonly TaskCategoryView[]>();
  public readonly plans = input.required<boolean>();
  public readonly changed = output<void>();

  protected readonly tones = PRIORITY_TONES;
  protected readonly priorities = Object.values(TaskPriorityEnum);
  /** An epic gathers tasks and is in no epic or sprint, so a task becomes one, or stops being one, in the form. */
  protected readonly types = WORK_TYPES;
  protected readonly retypes = computed(() => this.plans() && this.task().type !== TaskTypeEnum.EPIC);

  /** What was chosen, before the server has answered. */
  protected readonly type = linkedSignal(() => this.task().type);
  protected readonly priority = linkedSignal(() => this.task().priority);
  protected readonly chosen = linkedSignal<ReadonlySet<string>>(() => new Set(this.categories().map(({ id }) => id)));

  protected readonly open = signal(false);
  protected readonly find = signal('');
  protected readonly searches = computed(() => this.everything().length > FEW);

  /** The categories of the project, and those the task has though the project dropped them. */
  protected readonly everything = computed<readonly TaskCategoryView[]>(() => {
    const known = this.space.categories();
    const ids = new Set(known.map(({ id }) => id));
    return [...known, ...this.categories().filter(({ id }) => !ids.has(id))];
  });
  protected readonly shown = computed(() => this.everything().filter(({ id }) => this.chosen().has(id)));
  protected readonly listed = computed(() => {
    const text = this.find().trim().toLocaleLowerCase();
    return this.everything().filter(({ name }) => name.toLocaleLowerCase().includes(text));
  });

  protected changeType(type: TaskTypeEnum): void {
    if (type !== this.type()) {
      this.type.set(type);
      this.save({ type });
    }
  }

  protected changePriority(priority: TaskPriorityEnum): void {
    if (priority !== this.priority()) {
      this.priority.set(priority);
      this.save({ priority });
    }
  }

  protected toggle(id: string): void {
    this.chosen.update(chosen => toggled(chosen, id));
  }

  protected handleOpen(open: boolean): void {
    this.open.set(open);
    this.find.set('');
    const before = this.categories();
    const chosen = this.chosen();
    if (!open && (chosen.size !== before.length || before.some(({ id }) => !chosen.has(id)))) {
      this.save({ categories: referencesTo([...chosen]) });
    }
  }

  private save(change: Partial<UpdateTaskPayload>): void {
    const task = this.task();
    this.api.update(task.id, { ...payloadOf(task), ...change }, task.version).subscribe({
      next: () => this.changed.emit(),
      error: () => {
        this.type.set(task.type);
        this.priority.set(task.priority);
        this.chosen.set(new Set(this.categories().map(({ id }) => id)));
        this.changed.emit();
      },
    });
  }
}
