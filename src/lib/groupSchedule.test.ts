import { describe, expect, it } from 'vitest';
import { formatGroupSchedule, getGroupSchedule } from './groupSchedule';

const uzbekWeekdays = [
  'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba',
  'Juma', 'Shanba', 'Yakshanba'
];

describe('group schedule formatting', () => {
  it('formats structured weekdays and times in Uzbek', () => {
    expect(formatGroupSchedule({
      schedule: '',
      schedule_days: [2, 4],
      schedule_start_time: '14:00:00',
      schedule_end_time: '16:00:00'
    }, uzbekWeekdays)).toBe('Seshanba, Payshanba · 14:00-16:00');
  });

  it('parses a supported legacy weekday and time string', () => {
    const schedule = getGroupSchedule({ schedule: 'Tue, Thu • 14:00 - 16:00' });
    expect(schedule).toEqual({ days: [2, 4], startTime: '14:00', endTime: '16:00' });
  });

  it('preserves an unparseable legacy schedule as a safe fallback', () => {
    const schedule = { schedule: 'SESHANBA 2 4' };
    expect(getGroupSchedule(schedule)).toBeNull();
    expect(formatGroupSchedule(schedule, uzbekWeekdays)).toBe('SESHANBA 2 4');
  });
});
