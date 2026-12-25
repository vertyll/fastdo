import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiDialog } from '@vertyll/ui/dialog';
import { UiField } from '@vertyll/ui/field';
import { UiSelect } from '@vertyll/ui/select';
import { finalize } from 'rxjs';
import { EstimationUnitEnum } from '../../project/defs/project.defs';
import { EstimatePipe } from '../pipes/estimate-pipe';
import { Messages } from '../../shared/services/messages';
import { SprintApi } from '../data-access/sprint-api';
import { Sprint } from '../defs/sprint.defs';

export interface CompleteSprintData {
  readonly sprint: Sprint;
  /** The sprints that what is left may go to. */
  readonly planned: readonly Sprint[];
  readonly completed: number;
  readonly left: number;
  readonly leftEstimate: number;
  readonly unit: EstimationUnitEnum;
}

const BACKLOG = 'backlog';

@Component({
  selector: 'app-complete-sprint',
  imports: [EstimatePipe, ReactiveFormsModule, TranslatePipe, UiButton, UiDialog, UiField, UiSelect],
  templateUrl: './complete-sprint.html',
})
export class CompleteSprint {
  private readonly api = inject(SprintApi);
  private readonly messages = inject(Messages);
  private readonly translate = inject(TranslateService);

  protected readonly data = inject<CompleteSprintData>(DIALOG_DATA);
  protected readonly dialog = inject<DialogRef<boolean>>(DialogRef);
  protected readonly saving = signal(false);
  protected readonly target = new FormControl(BACKLOG, { nonNullable: true });
  protected readonly targets = computed(() => [
    { value: BACKLOG, label: this.translate.instant('interface.backlog.title') },
    ...this.data.planned.map(({ id, name }) => ({ value: id, label: name })),
  ]);

  protected complete(): void {
    const target = this.target.value;
    this.saving.set(true);
    this.api
      .complete(this.data.sprint, target === BACKLOG ? null : target)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.messages.success('interface.sprint.completed');
          this.dialog.close(true);
        },
        error: () => {},
      });
  }
}
