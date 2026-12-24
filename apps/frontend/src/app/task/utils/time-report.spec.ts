import { describe, expect, it } from 'vitest';
import { minutesByDay, minutesByPerson } from './time-report';

const ada = { id: 'u1', displayName: 'Ada', avatarFileId: null };
const alan = { id: 'u2', displayName: 'Alan', avatarFileId: null };
const worked = [
  { author: ada, workedOn: '2026-12-01', minutes: 60 },
  { author: alan, workedOn: '2026-12-01', minutes: 30 },
  { author: alan, workedOn: '2026-12-03', minutes: 90 },
];

describe('minutesByDay', () => {
  it('adds up each day, and shows those nobody worked on', () => {
    expect(minutesByDay(worked, '2026-12-01', '2026-12-03')).toEqual([
      { day: '2026-12-01', minutes: 90 },
      { day: '2026-12-02', minutes: 0 },
      { day: '2026-12-03', minutes: 90 },
    ]);
  });

  it('shows only the days somebody worked on in a long period', () => {
    expect(minutesByDay(worked, '2026-01-01', '2026-12-31').map(({ day }) => day)).toEqual([
      '2026-12-01',
      '2026-12-03',
    ]);
  });
});

describe('minutesByPerson', () => {
  it('puts the longest time first', () => {
    expect(minutesByPerson(worked)).toEqual([
      { person: alan, minutes: 120 },
      { person: ada, minutes: 60 },
    ]);
  });
});
