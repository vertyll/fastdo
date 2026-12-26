import { Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroCalendar, heroChatBubbleLeft } from '@ng-icons/heroicons/outline';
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

/** A task on the board. */
@Component({
  selector: 'app-task-card',
  imports: [
    AppDatePipe,
    ColorLabel,
    NgIconComponent,
    EstimatePipe,
    TaskAssignees,
    RouterLink,
    TaskType,
    TranslatePipe,
    UiBadge,
  ],
  viewProviders: [provideIcons({ heroCalendar, heroChatBubbleLeft })],
  templateUrl: './task-card.html',
  styleUrl: './task-card.css',
})
export class TaskCard {
  protected readonly space = inject(ProjectSpace);

  public readonly task = input.required<TaskListItem>();
  /** Other people have the task now. */
  public readonly changed = output<AssigneesChange>();

  protected readonly tones = PRIORITY_TONES;
  protected readonly estimate = computed(() => estimateOf(this.task(), this.space.unit()));
  protected readonly overdue = computed(() =>
    isOverdue(this.task().due_date, this.task().completed_at !== null, today()),
  );
}
