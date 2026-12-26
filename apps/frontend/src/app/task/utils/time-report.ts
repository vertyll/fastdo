import { addDays } from '@vertyll/ui/utilities';
import { ProjectWorkLog } from '../defs/report.defs';
import { TaskUserView } from '../defs/task.defs';

type WorkedDays = ProjectWorkLog['days'];

/** Above this many days a chart shows only those somebody worked on. */
const MOST_DAYS = 62;

/** The time spent on each day of a period, with the days nobody worked on. */
export function minutesByDay(
  worked: WorkedDays,
  from: string,
  to: string,
): readonly { readonly day: string; readonly minutes: number }[] {
  const minutes = new Map<string, number>();
  for (const entry of worked) {
    minutes.set(entry.worked_on, (minutes.get(entry.worked_on) ?? 0) + entry.minutes);
  }
  const days: string[] = [];
  for (let day = from; day <= to && days.length <= MOST_DAYS; day = addDays(day, 1)) {
    days.push(day);
  }
  const shown = days.length > MOST_DAYS ? [...minutes.keys()].sort((one, other) => one.localeCompare(other)) : days;
  return shown.map(day => ({ day, minutes: minutes.get(day) ?? 0 }));
}

/** The time each person spent, the longest first. */
export function minutesByPerson(
  worked: WorkedDays,
): readonly { readonly person: TaskUserView; readonly minutes: number }[] {
  const people = new Map<string, { person: TaskUserView; minutes: number }>();
  for (const { author, minutes } of worked) {
    people.set(author.id, { person: author, minutes: (people.get(author.id)?.minutes ?? 0) + minutes });
  }
  return [...people.values()].sort((one, other) => other.minutes - one.minutes);
}
