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
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiDialog } from '@vertyll/ui/dialog';
import { UiField, UiInput } from '@vertyll/ui/field';
import { catchError, finalize, forkJoin, map, of } from 'rxjs';
import { IcuPattern } from '../../core/i18n/icu-pattern';
import { FieldErrorPipe, OwnError } from '../../shared/pipes/field-error-pipe';
import { Messages } from '../../shared/services/messages';
import { showInvalid } from '../../shared/utils/form-errors';
import { TranslationAdminApi } from '../data-access/translation-admin-api';

/** One text in one language. */
export interface EditTarget {
  readonly key: string;
  readonly language: string;
  readonly defaultValue: string | null;
  readonly effectiveValue: string | null;
  readonly version: number | null;
}

/** Rewords texts of the back end. A text uses only the arguments it is filled in with, such as `{name}`. */
@Component({
  selector: 'app-translation-form',
  imports: [FieldErrorPipe, ReactiveFormsModule, TranslatePipe, UiButton, UiDialog, UiField, UiInput],
  templateUrl: './translation-form.html',
  styleUrl: './translation-form.css',
})
export class TranslationForm {
  private readonly api = inject(TranslationAdminApi);
  private readonly messages = inject(Messages);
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
          validators: [
            ...(target.defaultValue ? [Validators.required] : []),
            control => this.checkPattern(control, target),
          ],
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
      return control.value === (target.effectiveValue ?? '') ? [] : [{ ...target, value: control.value }];
    });
    if (changed.length === 0) {
      this.dialog.close(false);
      return;
    }
    this.saving.set(true);
    // Each text is saved on its own, so one that is refused does not hold back the others.
    const saves = changed.map(({ key, language, value, version }) =>
      (value.trim() ? this.api.override(key, language, value, version) : this.api.clearOverride(key, language)).pipe(
        map(() => true),
        catchError(() => of(false)),
      ),
    );
    forkJoin(saves)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe(results => {
        if (results.includes(false)) {
          this.messages.error('interface.admin.save_error');
        } else {
          this.messages.success('interface.admin.saved');
        }
        this.dialog.close(true);
      });
  }

  /** Checks what the back end does too, so a text it would refuse is not sent. */
  private checkPattern({ value }: AbstractControl<string>, target: EditTarget): ValidationErrors | null {
    const pattern = IcuPattern.parse(value, target.language);
    if (!pattern) {
      return { pattern: 'interface.admin.invalid_pattern' };
    }
    const forms = pattern.requiredPluralForms();
    if (forms) {
      return { forms: { key: 'interface.admin.plural_forms', params: { forms } } satisfies OwnError };
    }
    const names = this.unknownIn(pattern, target);
    return names
      ? { unknown: { key: 'interface.admin.unknown_placeholders', params: { names } } satisfies OwnError }
      : null;
  }

  /** The code fills in the same arguments whatever the language, so those of every default are known in each. */
  private unknownIn(pattern: IcuPattern, { key }: EditTarget): string {
    const known = new Set(
      this.targets
        .filter(target => target.key === key)
        .flatMap(({ defaultValue, language }) => [
          ...(IcuPattern.parse(defaultValue ?? '', language)?.arguments() ?? []),
        ]),
    );
    return [...pattern.arguments()]
      .filter(name => !known.has(name))
      .sort((a, b) => a.localeCompare(b))
      .map(name => `{${name}}`)
      .join(', ');
  }
}
