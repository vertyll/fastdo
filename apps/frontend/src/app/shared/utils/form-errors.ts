import { AbstractControl, FormResetEvent } from '@angular/forms';
import { first } from 'rxjs';
import { fieldErrorsOf } from './api-error.utils';

/**
 * Puts what the server refused next to the fields it named, until each is changed.
 *
 * @returns whether every refusal found its field
 */
export function showServerErrors(form: AbstractControl, error: unknown): boolean {
  const refused = Object.entries(fieldErrorsOf(error));
  const placed = refused.filter(([field, messages]) => {
    const control = form.get(field);
    control?.setErrors({ server: messages[0] });
    control?.markAsTouched();
    return control !== null;
  });
  return refused.length > 0 && placed.length === refused.length;
}

/** The forms somebody has tried to send as they are, until they are reset. */
const tried = new WeakSet<AbstractControl>();

/**
 * Whether what is wrong with a field is to be said: it was changed and left, the form was tried, or the server refused
 * it. One that somebody only passed through is not yet wrong.
 */
export function showsErrors(control: AbstractControl): boolean {
  return control.touched && (control.dirty || tried.has(control.root) || control.hasError('server'));
}

/** A form and a group of fields are invalid with their fields, so what counts is the innermost. */
function firstInvalid(host: HTMLElement): HTMLElement | null {
  const field = [...host.querySelectorAll<HTMLElement>('.ng-invalid')].find(one => !one.querySelector('.ng-invalid'));
  return field?.matches('input, textarea') ? field : (field?.querySelector<HTMLElement>('input, button') ?? null);
}

/** Shows what is missing in a form, and goes to the first field that needs a change. */
export function showInvalid(form: AbstractControl, host: HTMLElement): void {
  form.markAllAsTouched();
  const { root } = form;
  tried.add(root);
  root.events.pipe(first(event => event instanceof FormResetEvent)).subscribe(() => tried.delete(root));
  setTimeout(() => firstInvalid(host)?.focus());
}
