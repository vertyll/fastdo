import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, ElementRef, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiDatePicker } from '@vertyll/ui/date-picker';
import { UiDialog } from '@vertyll/ui/dialog';
import { UiField, UiInput } from '@vertyll/ui/field';
import { UiFormGrid, UiFormWide } from '@vertyll/ui/form-layout';
import { addDays, today } from '@vertyll/ui/utilities';
import { finalize, Observable } from 'rxjs';
import { FieldErrorPipe } from '../../shared/pipes/field-error-pipe';
import { Messages } from '../../shared/services/messages';
import { showInvalid, showServerErrors } from '../../shared/utils/form-errors';
import { SprintApi } from '../data-access/sprint-api';
import { Sprint, SprintPayload } from '../defs/sprint.defs';

export interface SprintFormData {
  readonly projectId: string;
  readonly sprint: Sprint | null;
  /** Whether the sprint starts with this, so it needs its days. */
  readonly starts: boolean;
}

const USUAL_DAYS = 14;

/** Refuses an end before the start; days written as ISO 8601 are in the order of their texts. */
export function daysInOrder(
  form: AbstractControl<{ start_date: string | null; end_date: string | null }>,
): ValidationErrors | null {
  const { start_date, end_date } = form.value;
  return start_date && end_date && end_date < start_date ? { order: 'interface.sprint.endsBeforeStart' } : null;
}

@Component({
  selector: 'app-sprint-form',
  imports: [
    FieldErrorPipe,
    ReactiveFormsModule,
    TranslatePipe,
    UiButton,
    UiDatePicker,
    UiDialog,
    UiField,
    UiFormGrid,
    UiFormWide,
    UiInput,
  ],
  templateUrl: './sprint-form.html',
})
export class SprintForm {
  private readonly api = inject(SprintApi);
  private readonly messages = inject(Messages);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly data = inject<SprintFormData>(DIALOG_DATA);
  protected readonly dialog = inject<DialogRef<boolean>>(DialogRef);
  protected readonly saving = signal(false);
  protected readonly words = wordsOf(this.data);

  private readonly firstDay = this.data.sprint?.start_date ?? (this.data.starts ? today() : null);
  private readonly needed = this.data.starts ? [Validators.required] : [];

  protected readonly form = new FormGroup(
    {
      name: new FormControl(this.data.sprint?.name ?? '', {
        nonNullable: true,
        validators: [Validators.required, Validators.maxLength(255)],
      }),
      goal: new FormControl(this.data.sprint?.goal ?? '', { nonNullable: true }),
      start_date: new FormControl<string | null>(this.firstDay, this.needed),
      end_date: new FormControl<string | null>(
        this.data.sprint?.end_date ?? (this.data.starts && this.firstDay ? addDays(this.firstDay, USUAL_DAYS) : null),
        this.needed,
      ),
    },
    { validators: [daysInOrder] },
  );

  protected save(): void {
    if (this.form.invalid) {
      showInvalid(this.form, this.host);
      return;
    }
    const value = this.form.getRawValue();
    this.saving.set(true);
    this.send({ ...value, goal: value.goal.trim() || null })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.messages.success(this.data.starts ? 'interface.sprint.started' : 'interface.sprint.saved');
          this.dialog.close(true);
        },
        error: (error: unknown) => showServerErrors(this.form, error),
      });
  }

  private send(payload: SprintPayload): Observable<Sprint> {
    const { sprint, starts, projectId } = this.data;
    if (sprint === null) {
      return this.api.create(projectId, payload);
    }
    return starts
      ? this.api.start(sprint, payload.start_date ?? '', payload.end_date ?? '')
      : this.api.update(sprint, payload);
  }
}

function wordsOf({ starts, sprint }: SprintFormData): { readonly heading: string; readonly confirm: string } {
  if (starts) {
    return { heading: 'interface.sprint.start', confirm: 'interface.sprint.start' };
  }
  return sprint
    ? { heading: 'interface.sprint.edit', confirm: 'interface.basic.save' }
    : { heading: 'interface.sprint.create', confirm: 'interface.basic.create' };
}
