import { inject, Pipe, PipeTransform } from '@angular/core';
import { Language } from '../services/language';

export type DateLook = 'day' | 'shortDay' | 'moment';

const LOOKS: Record<DateLook, Intl.DateTimeFormatOptions> = {
  day: { dateStyle: 'medium' },
  shortDay: { day: 'numeric', month: 'short' },
  moment: { dateStyle: 'medium', timeStyle: 'short' },
};

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const formats = new Map<string, Intl.DateTimeFormat>();

/** A day such as `2026-12-24`, or a moment, as the language writes it. A day has no zone, so it never shifts. */
export function formatDate(value: string, look: DateLook, language: string): string {
  const timeZone = DAY.test(value) ? 'UTC' : undefined;
  const key = `${language}|${look}|${timeZone}`;
  let format = formats.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(language, { ...LOOKS[look], timeZone });
    formats.set(key, format);
  }
  return format.format(new Date(value));
}

/** Impure, so what is on the page follows the language. */
@Pipe({ name: 'appDate', pure: false })
export class AppDatePipe implements PipeTransform {
  private readonly language = inject(Language);

  public transform(value: string | null | undefined, look: DateLook = 'day'): string {
    return value ? formatDate(value, look, this.language.current()) : '';
  }
}
