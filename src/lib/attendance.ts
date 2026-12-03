import { AttendanceRecord, AttendanceStatus } from '../types';

export type AttendanceRange = 'today' | 'week' | 'month' | 'custom';

export interface DateRange {
  start: string;
  end: string;
}

export const toDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getAttendanceDateRange = (
  range: AttendanceRange,
  today = new Date(),
  customStart = toDateKey(today),
  customEnd = toDateKey(today)
): DateRange => {
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (range === 'today') return { start: toDateKey(end), end: toDateKey(end) };
  if (range === 'custom') return {
    start: customStart <= customEnd ? customStart : customEnd,
    end: customStart <= customEnd ? customEnd : customStart
  };
  if (range === 'week') {
    const weekdayOffset = (end.getDay() + 6) % 7;
    const start = new Date(end);
    start.setDate(end.getDate() - weekdayOffset);
    return { start: toDateKey(start), end: toDateKey(end) };
  }
  const start = new Date(end.getFullYear(), end.getMonth(), 1);
  return { start: toDateKey(start), end: toDateKey(end) };
};

export const getAttendancePercentage = (
  records: Pick<AttendanceRecord, 'status'>[],
  emptyValue = 0
): number => {
  const counted = records.filter(record => record.status !== 'excused');
  if (!counted.length) return emptyValue;
  const attendancePoints = counted.reduce((points, record) => {
    if (record.status === 'present') return points + 1;
    if (record.status === 'late') return points + 0.5;
    return points;
  }, 0);
  return Math.round((attendancePoints / counted.length) * 100);
};

export const getConsecutiveAbsenceCounts = (
  records: Pick<AttendanceRecord, 'student_id' | 'group_id' | 'date' | 'status'>[]
): Map<string, number> => {
  const grouped = new Map<string, typeof records>();
  records.forEach(record => {
    const key = `${record.group_id}:${record.student_id}`;
    grouped.set(key, [...(grouped.get(key) || []), record]);
  });

  const streaks = new Map<string, number>();
  grouped.forEach((items, key) => {
    const byDate = new Map<string, AttendanceStatus>();
    items.forEach(item => byDate.set(item.date, item.status));
    const ordered = [...byDate.entries()].sort(([a], [b]) => b.localeCompare(a));
    let count = 0;
    for (const [, status] of ordered) {
      if (status !== 'absent') break;
      count += 1;
    }
    if (count) streaks.set(key, count);
  });
  return streaks;
};

export const escapeCsvCell = (value: string | number | null | undefined): string => {
  const raw = String(value ?? '');
  const normalized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${normalized.replace(/"/g, '""')}"`;
};
