import { booleanAttribute, Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { UiBadge } from '@vertyll/ui/badge';
import { today } from '@vertyll/ui/utilities';
import { ProjectSpace } from '../../project/project-space';
import { ColorLabel } from '../../shared/components/color-label';
import { AppDatePipe } from '../../shared/pipes/app-date-pipe';
import { EstimatePipe } from '../pipes/estimate-pipe';
import { TaskListItem } from '../defs/task.defs';
import { estimateOf } from '../utils/estimates';
import { isOverdue, PRIORITY_TONES } from '../utils/task-looks';
import { AssigneesChange, TaskAssignees } from './task-assignees';
import { TaskType } from './task-type';

/** A task in one line of the backlog; on a phone what is about it goes under its name. */
@Component({
  selector: 'app-task-row',
  imports: [AppDatePipe, ColorLabel, EstimatePipe, RouterLink, TaskAssignees, TaskType, TranslatePipe, UiBadge],
  templateUrl: './task-row.html',
  styleUrl: './task-row.css',
})
export class TaskRow {
  protected readonly space = inject(ProjectSpace);

  public readonly task = input.required<TaskListItem>();
  /** Other people have the task now. */
  public readonly changed = output<AssigneesChange>();
  /** Leaves out the name of the epic, for a list in which it is the same for every task. */
  public readonly inEpic = input(false, { transform: booleanAttribute });

  protected readonly tones = PRIORITY_TONES;
  protected readonly estimate = computed(() => estimateOf(this.task(), this.space.unit()));
  protected readonly overdue = computed(() =>
    isOverdue(this.task().due_date, this.task().completed_at !== null, today()),
  );
}
