import { Sprint } from '../defs/sprint.defs';

export interface Share {
  readonly name: string;
  readonly value: number;
}

/** As many parts of a whole as there are colors that can be told apart. */
const MOST_SHARES = 6;

/** The parts of a whole without empty ones, the smallest gathered in one when there are too many. */
export function shares(parts: readonly Share[], others: string): readonly Share[] {
  const present = parts.filter(({ value }) => value > 0);
  if (present.length <= MOST_SHARES) {
    return present;
  }
  const bySize = [...present].sort((one, other) => other.value - one.value);
  const kept = new Set(bySize.slice(0, MOST_SHARES - 1));
  const rest = bySize.slice(MOST_SHARES - 1).reduce((sum, { value }) => sum + value, 0);
  return [...present.filter(part => kept.has(part)), { name: others, value: rest }];
}

/** What would be left after each day of a sprint if the work went evenly, to nothing on the last. */
export function idealLine(total: number, days: number): readonly number[] {
  if (days < 2) {
    return days === 1 ? [0] : [];
  }
  return Array.from({ length: days }, (_, day) => Math.round(total * (1 - day / (days - 1)) * 10) / 10);
}

export interface SprintVelocity {
  readonly name: string;
  readonly committed: number;
  readonly completed: number;
}

const SPRINTS_SHOWN = 8;

/** The points, or else the tasks, of the last sprints that have ended, the oldest first. */
export function velocityOf(sprints: readonly Sprint[], inPoints: boolean): readonly SprintVelocity[] {
  return sprints
    .flatMap(({ name, outcome, completed_at, committed_points }) =>
      outcome && completed_at
        ? [
            {
              name,
              completed_at,
              committed: inPoints ? (committed_points ?? 0) : outcome.total_tasks,
              completed: inPoints ? outcome.completed_points : outcome.completed_tasks,
            },
          ]
        : [],
    )
    .sort((one, other) => one.completed_at.localeCompare(other.completed_at))
    .slice(-SPRINTS_SHOWN)
    .map(({ name, committed, completed }) => ({ name, committed, completed }));
}
