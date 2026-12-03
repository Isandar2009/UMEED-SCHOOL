export interface GroupSchedule {
  days: number[];
  startTime: string;
  endTime: string;
}

export interface GroupScheduleRecord {
  schedule: string;
  schedule_days?: number[] | null;
  schedule_start_time?: string | null;
  schedule_end_time?: string | null;
}

const dayNumbers = new Map<string, number>([
  ['dushanba', 1], ['monday', 1], ['mon', 1],
  ['seshanba', 2], ['tuesday', 2], ['tue', 2], ['tues', 2],
  ['chorshanba', 3], ['wednesday', 3], ['wed', 3],
  ['payshanba', 4], ['thursday', 4], ['thu', 4], ['thur', 4], ['thurs', 4],
  ['juma', 5], ['friday', 5], ['fri', 5],
  ['shanba', 6], ['saturday', 6], ['sat', 6],
  ['yakshanba', 7], ['sunday', 7], ['sun', 7]
]);

const normalizeTime = (time: string): string | null => {
  const match = /^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/.exec(time.trim());
  return match ? `${match[1]}:${match[2]}` : null;
};

const parseLegacySchedule = (schedule: string): GroupSchedule | null => {
  const normalized = schedule.toLocaleLowerCase('en-US');
  const withoutTimes = normalized.replace(/(?:[01]?\d|2[0-3]):[0-5]\d(?::[0-5]\d)?/g, ' ');
  const dayTokens = withoutTimes.match(/[a-zа-яё]+|[1-7]/g) || [];
  const days = [...new Set(dayTokens.flatMap(token => {
    const mappedDay = dayNumbers.get(token);
    return mappedDay ? [mappedDay] : /^\d$/.test(token) ? [Number(token)] : [];
  }))].sort((first, second) => first - second);
  const times = normalized.match(/(?:[01]?\d|2[0-3]):[0-5]\d(?::[0-5]\d)?/g) || [];
  const startTime = times[0] ? normalizeTime(times[0]) : null;
  const endTime = times[1] ? normalizeTime(times[1]) : null;

  if (!days.length || !startTime || !endTime) return null;
  return { days, startTime, endTime };
};

export const getGroupSchedule = (group: GroupScheduleRecord): GroupSchedule | null => {
  const days = group.schedule_days?.filter(day => Number.isInteger(day) && day >= 1 && day <= 7) || [];
  const startTime = group.schedule_start_time ? normalizeTime(group.schedule_start_time) : null;
  const endTime = group.schedule_end_time ? normalizeTime(group.schedule_end_time) : null;

  if (days.length && startTime && endTime) {
    return { days: [...new Set(days)].sort((first, second) => first - second), startTime, endTime };
  }

  try {
    const parsed = JSON.parse(group.schedule) as Partial<GroupSchedule>;
    if (Array.isArray(parsed.days) && typeof parsed.startTime === 'string' && typeof parsed.endTime === 'string') {
      const parsedDays = parsed.days.filter(day => Number.isInteger(day) && day >= 1 && day <= 7);
      const parsedStart = normalizeTime(parsed.startTime);
      const parsedEnd = normalizeTime(parsed.endTime);
      if (parsedDays.length && parsedStart && parsedEnd) {
        return { days: [...new Set(parsedDays)].sort((first, second) => first - second), startTime: parsedStart, endTime: parsedEnd };
      }
    }
  } catch {
    return parseLegacySchedule(group.schedule);
  }

  return parseLegacySchedule(group.schedule);
};

export const formatGroupSchedule = (
  group: GroupScheduleRecord,
  weekdays: string[]
): string => {
  const schedule = getGroupSchedule(group);
  if (!schedule) return group.schedule;

  const dayLabels = schedule.days.map(day => weekdays[day - 1]).filter(Boolean);
  if (!dayLabels.length) return group.schedule;
  return `${dayLabels.join(', ')} · ${schedule.startTime}-${schedule.endTime}`;
};
