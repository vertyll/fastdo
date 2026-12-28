import { describe, expect, it } from 'vitest';
import { minutesByDay, minutesByPerson } from './time-report';

const ada = { id: 'u1', display_name: 'Ada', avatar: null };
const alan = { id: 'u2', display_name: 'Alan', avatar: null };
const worked = [
  { author: ada, work_date: '2026-12-01', duration: 'PT60M' },
  { author: alan, work_date: '2026-12-01', duration: 'PT30M' },
  { author: alan, work_date: '2026-12-03', duration: 'PT90M' },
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
