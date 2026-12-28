import { AbstractControl, ValidationErrors } from '@angular/forms';

const HOURS_AND_MINUTES = /^(?:(\d+(?:[.,]\d+)?)\s*h)?\s*(?:(\d+)\s*m)?$/i;
const ISO_DURATION = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:\d+S)?$/;
const MINUTES_PER_HOUR = 60;

/** The minutes in a duration as the back end writes it, of ISO 8601 and in hours at most, such as `PT1H30M`. */
export function minutesOf(duration: string): number {
  const [, hours, minutes] = ISO_DURATION.exec(duration) ?? [];
  return Number(hours ?? 0) * MINUTES_PER_HOUR + Number(minutes ?? 0);
}

/** The minutes as the back end takes them, a duration of ISO 8601. */
export function toDuration(minutes: number): string {
  return `PT${minutes}M`;
}

export function parseDuration(input: string): number | null {
  const value = input.trim().toLowerCase();
  if (!value) {
    return null;
  }

  if (/^\d+$/.test(value)) {
    const minutes = Number(value);
    return minutes > 0 ? minutes : null;
  }

  const match = HOURS_AND_MINUTES.exec(value);
  if (!match || (!match[1] && !match[2])) {
    return null;
  }

  const hours = match[1] ? Number(match[1].replace(',', '.')) : 0;
  const minutes = match[2] ? Number(match[2]) : 0;
  const total = Math.round(hours * MINUTES_PER_HOUR + minutes);
  return total > 0 ? total : null;
}

export function formatDuration(minutes: number): string {
  if (minutes <= 0) {
    return '0m';
  }

  const hours = Math.floor(minutes / MINUTES_PER_HOUR);
  const rest = minutes % MINUTES_PER_HOUR;

  if (hours === 0) {
    return `${rest}m`;
  }
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`;
}

/** Refuses a text that is not a time spent, such as "1h 30m"; an empty one is for `Validators.required`. */
export function durationValidator(control: AbstractControl<string | null>): ValidationErrors | null {
  const text = control.value?.trim();
  return !text || parseDuration(text) !== null ? null : { duration: 'interface.workLog.durationInvalid' };
}
