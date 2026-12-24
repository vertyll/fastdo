import { Signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';

/** A control that shows what a signal holds, such as a part of the address, and hands over what is chosen instead. */
export function controlOf<T>(value: Signal<T>, choose: (chosen: T) => void): FormControl<T> {
  const control = new FormControl(value(), { nonNullable: true });
  toObservable(value)
    .pipe(takeUntilDestroyed())
    .subscribe(shown => control.setValue(shown, { emitEvent: false }));
  control.valueChanges.pipe(takeUntilDestroyed()).subscribe(choose);
  return control;
}
