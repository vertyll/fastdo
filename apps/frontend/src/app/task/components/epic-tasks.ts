import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiList, UiListItem } from '@vertyll/ui/list';
import { UiProgressBar } from '@vertyll/ui/progress';
import { Language } from '../../shared/services/language';
import { latest } from '../../shared/utils/latest';
import { TasksApi } from '../data-access/tasks-api';
import { Task, TaskSortFieldEnum } from '../defs/task.defs';
import { TaskRow } from './task-row';

const MOST_TASKS = 200;

/** The tasks an epic gathers, and how many of them are completed. */
@Component({
  selector: 'app-epic-tasks',
  imports: [RouterLink, TaskRow, TranslatePipe, UiButton, UiList, UiListItem, UiProgressBar],
  templateUrl: './epic-tasks.html',
  styleUrl: './task-items.css',
})
export class EpicTasks {
  private readonly api = inject(TasksApi);
  private readonly language = inject(Language);

  public readonly epic = input.required<Task>();
  public readonly plans = input.required<boolean>();

  protected readonly resource = rxResource({
    params: () => ({ projectId: this.epic().project.id, epicId: this.epic().id, language: this.language.current() }),
    stream: ({ params: { projectId, epicId } }) =>
      this.api.getAllByProjectId(projectId, {
        epicId,
        sortBy: TaskSortFieldEnum.RANK,
        sortDescending: false,
        page: 0,
        size: MOST_TASKS,
      }),
  });
  protected readonly tasks = computed(() => this.page()?.items ?? []);
  protected readonly completed = computed(() => this.tasks().filter(({ completedAt }) => completedAt !== null).length);
  private readonly page = latest(this.resource);
}
