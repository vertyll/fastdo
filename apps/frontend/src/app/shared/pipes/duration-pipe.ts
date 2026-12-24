import { Pipe, PipeTransform } from '@angular/core';
import { formatDuration } from '../utils/duration';

/** Minutes as hours and minutes, such as `1h 30m`. */
@Pipe({ name: 'duration' })
export class DurationPipe implements PipeTransform {
  public transform(minutes: number): string {
    return formatDuration(minutes);
  }
}
