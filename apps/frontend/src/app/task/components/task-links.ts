import { Component, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroPlus, heroXMark } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiList, UiListItem } from '@vertyll/ui/list';
import { ProjectSpace } from '../../project/project-space';
import { TasksApi } from '../data-access/tasks-api';
import { TaskLink } from '../task-link';
import { LinkDialogs } from '../link-dialogs';
import { TaskType } from './task-type';
import { UiTooltip } from '@vertyll/ui/tooltip';
import { noop } from 'rxjs';

/** How a task is tied to others: what it blocks, what blocks it, and what it is like. */
@Component({
  selector: 'app-task-links',
  imports: [NgIconComponent, RouterLink, TaskType, TranslatePipe, UiButton, UiList, UiListItem, UiTooltip],
  viewProviders: [provideIcons({ heroPlus, heroXMark })],
  templateUrl: './task-links.html',
  styleUrl: './task-items.css',
})
export class TaskLinks {
  private readonly api = inject(TasksApi);
  private readonly dialogs = inject(LinkDialogs);

  protected readonly space = inject(ProjectSpace);

  public readonly taskId = input.required<string>();
  public readonly links = input.required<readonly TaskLink[]>();
  public readonly plans = input.required<boolean>();
  public readonly changed = output();

  protected async add(): Promise<void> {
    if (await this.dialogs.add(this.space.projectId(), this.taskId(), this.links())) {
      this.changed.emit();
    }
  }

  protected remove(link: TaskLink): void {
    this.api.unlink(link.id).subscribe({ next: () => this.changed.emit(), error: noop });
  }
}
