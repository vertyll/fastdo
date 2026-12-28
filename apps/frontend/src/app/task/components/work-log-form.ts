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
import { UiChoice, UiSwitch } from '@vertyll/ui/choice';
import { UiDatePicker } from '@vertyll/ui/date-picker';
import { UiDialog } from '@vertyll/ui/dialog';
import { UiField, UiInput } from '@vertyll/ui/field';
import { UiFormGrid, UiFormWide } from '@vertyll/ui/form-layout';
import { today } from '@vertyll/ui/utilities';
import { finalize } from 'rxjs';
import { WorkLogRules } from '../../project/defs/project.defs';
import { FieldErrorPipe } from '../../shared/pipes/field-error-pipe';
import { Messages } from '../../shared/services/messages';
import { durationValidator, formatDuration, minutesOf, parseDuration, toDuration } from '../../shared/utils/duration';
import { showInvalid, showServerErrors } from '../../shared/utils/form-errors';
import { TasksApi } from '../data-access/tasks-api';
import { WorkLogEntry, WorkLogPayload } from '../defs/task.defs';

export interface WorkLogFormData {
  readonly taskId: string;
  readonly entry: WorkLogEntry | null;
  readonly rules: WorkLogRules;
}

const MOST_DESCRIPTION = 500;

/** Spaces alone describe nothing. */
function notBlank({ value }: AbstractControl<string>): ValidationErrors | null {
  return value.trim() ? null : { required: true };
}

@Component({
  selector: 'app-work-log-form',
  imports: [
    FieldErrorPipe,
    ReactiveFormsModule,
    TranslatePipe,
    UiButton,
    UiChoice,
    UiDatePicker,
    UiDialog,
    UiField,
    UiFormGrid,
    UiFormWide,
    UiInput,
    UiSwitch,
  ],
  templateUrl: './work-log-form.html',
})
export class WorkLogForm {
  private readonly api = inject(TasksApi);
  private readonly messages = inject(Messages);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly data = inject<WorkLogFormData>(DIALOG_DATA);
  protected readonly dialog = inject<DialogRef<boolean>>(DialogRef);
  protected readonly saving = signal(false);
  protected readonly today = today();

  protected readonly form = new FormGroup({
    duration: new FormControl(this.data.entry ? formatDuration(minutesOf(this.data.entry.duration)) : '', {
      nonNullable: true,
      validators: [Validators.required, durationValidator],
    }),
    work_date: new FormControl<string | null>(this.data.entry?.work_date ?? this.today, Validators.required),
    description: new FormControl(this.data.entry?.description ?? '', {
      nonNullable: true,
      validators: [Validators.maxLength(MOST_DESCRIPTION), ...(this.data.rules.descriptionRequired ? [notBlank] : [])],
    }),
    hidden: new FormControl(this.data.entry?.hidden ?? false, { nonNullable: true }),
  });

  protected save(): void {
    if (this.form.invalid) {
      showInvalid(this.form, this.host);
      return;
    }
    const { duration, work_date, description, hidden } = this.form.getRawValue();
    const payload: WorkLogPayload = {
      duration: toDuration(parseDuration(duration) ?? 0),
      work_date: work_date ?? this.today,
      description: description.trim() || null,
      hidden,
    };
    const { entry, taskId } = this.data;
    this.saving.set(true);
    (entry ? this.api.updateWorkLogEntry(entry.id, payload, entry.version) : this.api.logWork(taskId, payload))
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.messages.success('interface.workLog.saved');
          this.dialog.close(true);
        },
        error: (error: unknown) => showServerErrors(this.form, error),
      });
  }
}
