import { describe, expect, it } from 'vitest';
import {
  escapeCsvCell,
  getAttendanceDateRange,
  getAttendancePercentage,
  getConsecutiveAbsenceCounts,
  toDateKey
} from './attendance';

describe('attendance helpers', () => {
  it('creates local date ranges for today, week, month, and custom dates', () => {
    const today = new Date(2026, 10, 7);
    expect(getAttendanceDateRange('today', today)).toEqual({ start: '2026-11-07', end: '2026-11-07' });
    expect(getAttendanceDateRange('week', today)).toEqual({ start: '2026-11-02', end: '2026-11-07' });
    expect(getAttendanceDateRange('month', today)).toEqual({ start: '2026-11-01', end: '2026-11-07' });
    expect(getAttendanceDateRange('custom', today, '2026-11-21', '2026-11-08'))
      .toEqual({ start: '2026-11-08', end: '2026-11-21' });
    expect(toDateKey(today)).toBe('2026-11-07');
  });

  it('weights late attendance half and excludes excused records', () => {
    expect(getAttendancePercentage([
      { status: 'present' },
      { status: 'late' },
      { status: 'absent' },
      { status: 'excused' }
    ])).toBe(50);
    expect(getAttendancePercentage([{ status: 'excused' }])).toBe(0);
  });

  it('counts consecutive absences within a student group and stops at non-absence', () => {
    const records = [
      { group_id: 'g1', student_id: 's1', date: '2026-11-07', status: 'absent' as const },
      { group_id: 'g1', student_id: 's1', date: '2026-11-06', status: 'absent' as const },
      { group_id: 'g1', student_id: 's1', date: '2026-11-05', status: 'absent' as const },
      { group_id: 'g1', student_id: 's2', date: '2026-11-07', status: 'present' as const }
    ];
    expect(getConsecutiveAbsenceCounts(records).get('g1:s1')).toBe(3);
    expect(getConsecutiveAbsenceCounts(records).has('g1:s2')).toBe(false);
    expect(escapeCsvCell('O\'Neil, "A"')).toBe('"O\'Neil, ""A"""');
    expect(escapeCsvCell('=HYPERLINK("https://example.test")')).toBe('"\'=HYPERLINK(""https://example.test"")"');
  });
});
