import { inject, Pipe, PipeTransform } from '@angular/core';
import { AbstractControl, ValidationErrors } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { showsErrors } from '../utils/form-errors';

/** The messages of Angular's own validators: the last part of their keys, and what they are filled in with. */
const MESSAGES: Record<
  string,
  { readonly key: string; readonly params?: (details: Readonly<Record<string, unknown>>) => Record<string, unknown> }
> = {
  required: { key: 'required' },
  email: { key: 'email' },
  min: { key: 'min', params: details => ({ minValue: details['min'] }) },
  max: { key: 'max', params: details => ({ maxValue: details['max'] }) },
  minlength: { key: 'min_length', params: details => ({ minLength: details['requiredLength'] }) },
  maxlength: { key: 'max_length', params: details => ({ maxLength: details['requiredLength'] }) },
};

export interface OwnError {
  readonly key: string;
  readonly params: Record<string, unknown>;
}

/**
 * What is wrong with a field, for the `error` of its `ui-field`; nothing while it was only passed through.
 *
 * It is impure, as a control changes without a new reference. A validator of the application's own gives the key of its
 * message as the error's value, such as `{ duration: 'interface.work_log.duration_invalid' }`, or an `OwnError` when
 * the message has arguments.
 */
@Pipe({ name: 'fieldError', pure: false })
export class FieldErrorPipe implements PipeTransform {
  private readonly translate = inject(TranslateService);

  public transform(control: AbstractControl | null): string | undefined {
    return control?.errors && showsErrors(control) ? this.messageOf(control.errors) : undefined;
  }

  private messageOf(errors: ValidationErrors): string {
    const [name, details] = Object.entries(errors)[0];
    const message = MESSAGES[name];
    if (message) {
      return this.translate.instant(`interface.form_validation_message.${message.key}`, message.params?.(details));
    }
    const { key, params }: Partial<OwnError> = typeof details === 'string' ? { key: details } : details;
    return this.translate.instant(key ?? name, params);
  }
}
