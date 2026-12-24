import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, ElementRef, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormControl,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiDialog } from '@vertyll/ui/dialog';
import { UiField, UiInput } from '@vertyll/ui/field';
import { catchError, finalize, forkJoin, map, of } from 'rxjs';
import { FieldErrorPipe } from '../../shared/pipes/field-error-pipe';
import { Messages } from '../../shared/services/messages';
import { showInvalid } from '../../shared/utils/form-errors';
import { TranslationAdminApi } from '../data-access/translation-admin-api';
import { argumentDrift, bracesBalanced } from '../utils/icu';

/** One text in one language. */
export interface EditTarget {
  readonly key: string;
  readonly language: string;
  readonly defaultValue: string | null;
  readonly effectiveValue: string | null;
  readonly version: number | null;
}

/** Rewords texts of the back end. A text keeps the arguments it is filled in with, such as `{name}`. */
@Component({
  selector: 'app-translation-form',
  imports: [FieldErrorPipe, ReactiveFormsModule, TranslatePipe, UiButton, UiDialog, UiField, UiInput],
  templateUrl: './translation-form.html',
  styleUrl: './translation-form.css',
})
export class TranslationForm {
  private readonly api = inject(TranslationAdminApi);
  private readonly messages = inject(Messages);
  private readonly translate = inject(TranslateService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly targets = inject<readonly EditTarget[]>(DIALOG_DATA);
  /** The key, when only the texts of one are changed. */
  protected readonly single = this.targets.every(({ key }) => key === this.targets[0].key) ? this.targets[0].key : null;
  protected readonly dialog = inject<DialogRef<boolean>>(DialogRef);
  protected readonly saving = signal(false);

  protected readonly form = new FormArray(
    this.targets.map(
      target =>
        new FormControl(target.effectiveValue ?? '', {
          nonNullable: true,
          validators: [Validators.required, control => this.keepsArguments(control, target)],
        }),
    ),
  );

  protected save(): void {
    if (this.form.invalid) {
      showInvalid(this.form, this.host);
      return;
    }
    const changed = this.targets.flatMap((target, index) => {
      const control = this.form.at(index);
      return control.dirty ? [{ ...target, value: control.value }] : [];
    });
    if (changed.length === 0) {
      this.dialog.close(false);
      return;
    }
    this.saving.set(true);
    // Each text is saved on its own, so one that is refused does not hold back the others.
    const saves = changed.map(({ key, language, value, version }) =>
      this.api.override(key, language, value, version).pipe(
        map(() => true),
        catchError(() => of(false)),
      ),
    );
    forkJoin(saves)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe(results => {
        if (results.includes(false)) {
          this.messages.error('Admin.saveError');
        } else {
          this.messages.success('Admin.saved');
        }
        this.dialog.close(true);
      });
  }

  private keepsArguments({ value }: AbstractControl<string>, target: EditTarget): ValidationErrors | null {
    if (!bracesBalanced(value)) {
      return { braces: 'Admin.unbalancedBraces' };
    }
    const drift = argumentDrift(target.defaultValue, value);
    if (!drift) {
      return null;
    }
    const names = [...drift.missing, ...drift.unexpected].map(name => `{${name}}`).join(', ');
    return { drift: this.translate.instant('Admin.argumentDrift', { names }) };
  }
}
