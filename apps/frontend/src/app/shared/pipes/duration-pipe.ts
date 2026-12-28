import { Pipe, PipeTransform } from '@angular/core';
import { formatDuration, minutesOf } from '../utils/duration';

/** A duration of ISO 8601, or minutes, as hours and minutes, such as `1h 30m`. */
@Pipe({ name: 'duration' })
export class DurationPipe implements PipeTransform {
  public transform(duration: string | number): string {
    return formatDuration(typeof duration === 'string' ? minutesOf(duration) : duration);
  }
}
