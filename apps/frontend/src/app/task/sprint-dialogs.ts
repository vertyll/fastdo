import { inject, Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { UiDialogs } from '@vertyll/ui/dialog';
import { firstValueFrom } from 'rxjs';
import { EstimationUnitEnum } from '../project/defs/project.defs';
import { EstimatePipe } from './pipes/estimate-pipe';
import { Confirmations } from '../shared/services/confirmations';
import { CompleteSprint, CompleteSprintData } from './components/complete-sprint';
import { SprintForm, SprintFormData } from './components/sprint-form';
import { Sprint, SprintStateEnum } from './defs/sprint.defs';
import { TaskListItem } from './defs/task.defs';
import { estimateOf, estimatesOf } from './utils/estimates';

/** The dialogs that change a sprint; each answers whether it was changed. */
@Injectable({ providedIn: 'root' })
export class SprintDialogs {
  private readonly dialogs = inject(UiDialogs);
  private readonly confirmations = inject(Confirmations);
  private readonly translate = inject(TranslateService);
  private readonly estimates = inject(EstimatePipe);

  public create(projectId: string): Promise<boolean> {
    return this.openForm({ projectId, sprint: null, starts: false });
  }

  public edit(sprint: Sprint): Promise<boolean> {
    return this.openForm({ projectId: sprint.project.id, sprint, starts: false });
  }

  public start(sprint: Sprint): Promise<boolean> {
    return this.openForm({ projectId: sprint.project.id, sprint, starts: true });
  }

  /** Ends a sprint, given all those of its project and its own tasks. */
  public async complete(
    sprint: Sprint,
    sprints: readonly Sprint[],
    tasks: readonly TaskListItem[],
    unit: EstimationUnitEnum,
  ): Promise<boolean> {
    const left = tasks.filter(task => task.completed_at === null);
    const data: CompleteSprintData = {
      sprint,
      planned: sprints.filter(({ state }) => state === SprintStateEnum.PLANNED),
      completed: tasks.length - left.length,
      left: left.length,
      leftEstimate: estimatesOf(left, unit),
      unit,
    };
    const dialog = this.dialogs.open<boolean>(CompleteSprint, { data });
    return (await firstValueFrom(dialog.closed)) === true;
  }

  /**
   * Asks before a task comes into the sprint that runs, or leaves it, as that changes what the team has taken on. Any
   * other move is free.
   */
  public async confirmScope(
    from: Sprint | null,
    to: Sprint | null,
    task: Pick<TaskListItem, 'name' | 'story_points' | 'estimated_duration'>,
    unit: EstimationUnitEnum,
  ): Promise<boolean> {
    const running = [from, to].find(sprint => sprint?.state === SprintStateEnum.ACTIVE);
    if (from?.id === to?.id || !running) {
      return true;
    }
    const amount = estimateOf(task, unit);
    return this.confirmations.ask(
      'interface.sprint.scopeHeading',
      running === to ? 'interface.sprint.scopeGrows' : 'interface.sprint.scopeShrinks',
      {
        task: task.name,
        sprint: running.name,
        estimate: amount
          ? this.estimates.transform(amount, unit)
          : this.translate.instant('interface.sprint.noEstimate'),
      },
      'interface.sprint.scopeConfirm',
    );
  }

  private async openForm(data: SprintFormData): Promise<boolean> {
    return (await firstValueFrom(this.dialogs.open<boolean>(SprintForm, { data }).closed)) === true;
  }
}
