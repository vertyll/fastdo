import { Component, computed, inject, input, output, signal } from '@angular/core';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroUserPlus } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiCheckbox, UiChoice } from '@vertyll/ui/choice';
import { UiPopover, UiPopoverTrigger } from '@vertyll/ui/popover';
import { UiScrollArea } from '@vertyll/ui/scroll-area';
import { ProjectSpace } from '../../project/project-space';
import { Avatar } from '../../shared/components/avatar';
import { People, Person } from '../../shared/components/people';
import { SearchField } from '../../shared/components/search-field';
import { TasksApi } from '../data-access/tasks-api';
import { TaskListItem } from '../task';
import { TaskUserView } from '../task-view';
import { toggled } from '../../shared/utils/toggled';

/** What this needs of a task. */
type AssignedTask = Pick<TaskListItem, 'id' | 'name' | 'version' | 'assignees'>;

/** What changed: the people who have the task now, and the version it got. */
export type AssigneesChange = Pick<TaskListItem, 'version' | 'assignees'>;

/**
 * The faces of those who have a task. A press shows who they are; one who plans the work also gives the task to others
 * or takes it away there. The choice is saved at once, when the panel closes.
 */
@Component({
  selector: 'app-task-assignees',
  imports: [
    Avatar,
    NgIconComponent,
    People,
    SearchField,
    TranslatePipe,
    UiCheckbox,
    UiChoice,
    UiPopover,
    UiPopoverTrigger,
    UiScrollArea,
  ],
  viewProviders: [provideIcons({ heroUserPlus })],
  templateUrl: './task-assignees.html',
  styleUrl: './task-assignees.css',
})
export class TaskAssignees {
  private readonly api = inject(TasksApi);
  protected readonly space = inject(ProjectSpace);

  public readonly task = input.required<AssignedTask>();
  public readonly changed = output<AssigneesChange>();

  protected readonly open = signal(false);
  protected readonly find = signal('');
  /** Those chosen while the panel is open; before anything is saved the faces show them already. */
  protected readonly chosen = signal<ReadonlySet<string> | null>(null);

  /** The members, and those who have the task though they have left. */
  private readonly everybody = computed<readonly Person[]>(() => {
    const members = this.space.members().map(({ user: { id, display_name, email, avatar } }) => ({
      id,
      display_name: display_name || email,
      avatar,
    }));
    const known = new Set(members.map(({ id }) => id));
    return [...members, ...this.task().assignees.filter(({ id }) => !known.has(id))];
  });

  protected readonly listed = computed(() => {
    const text = this.find().trim().toLowerCase();
    const people = this.space.plans() ? this.everybody() : this.task().assignees;
    return people.filter(({ display_name }) => display_name.toLowerCase().includes(text));
  });

  protected readonly shown = computed<readonly TaskUserView[]>(() => {
    const chosen = this.chosen();
    return chosen ? this.everybody().filter(({ id }) => chosen.has(id)) : this.task().assignees;
  });

  protected has(id: string): boolean {
    return this.shown().some(person => person.id === id);
  }

  protected toggle(id: string): void {
    this.chosen.set(toggled(new Set(this.shown().map(person => person.id)), id));
  }

  protected handleOpen(open: boolean): void {
    this.open.set(open);
    this.find.set('');
    const { id, version, assignees } = this.task();
    const people = this.shown();
    if (
      open ||
      (people.length === assignees.length && people.every(person => assignees.some(a => a.id === person.id)))
    ) {
      this.chosen.set(null);
      return;
    }
    this.api
      .changeAssignees(
        id,
        people.map(person => person.id),
        version,
      )
      .subscribe({
        next: task => {
          this.changed.emit({ version: task.version, assignees: [...people] });
          this.chosen.set(null);
        },
        error: () => this.chosen.set(null),
      });
  }
}
