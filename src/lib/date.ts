export type DateFormat = 'long' | 'short' | 'month-year' | 'date-time';
export type DateLanguage = 'uz' | 'en';

const uzbekMonths = [
  'yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun',
  'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'
];

const uzbekWeekdays = [
  'yakshanba', 'dushanba', 'seshanba', 'chorshanba',
  'payshanba', 'juma', 'shanba'
];

const englishMonths = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const englishShortMonths = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

const englishWeekdays = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
];

const pad = (value: number) => String(value).padStart(2, '0');

export const formatDate = (
  date: Date,
  format: DateFormat = 'long',
  language: DateLanguage = 'uz'
): string => {
  if (Number.isNaN(date.getTime())) {
    throw new RangeError('Cannot format an invalid date.');
  }

  const day = date.getDate();
  const month = date.getMonth();
  const year = date.getFullYear();

  if (language === 'uz') {
    if (format === 'short') return `${pad(day)}.${pad(month + 1)}.${year}`;
    if (format === 'month-year') return `${uzbekMonths[month]} ${year}`;
    if (format === 'date-time') return `${pad(day)}.${pad(month + 1)}.${year} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
    return `${day}-${uzbekMonths[month]}, ${year}, ${uzbekWeekdays[date.getDay()]}`;
  }

  if (format === 'short') return `${englishShortMonths[month]} ${day}, ${year}`;
  if (format === 'month-year') return `${englishMonths[month]} ${year}`;
  if (format === 'date-time') {
    const hour = date.getHours();
    const hour12 = hour % 12 || 12;
    return `${englishShortMonths[month]} ${day}, ${year}, ${hour12}:${pad(date.getMinutes())} ${hour < 12 ? 'AM' : 'PM'}`;
  }
  return `${englishWeekdays[date.getDay()]}, ${englishMonths[month]} ${day}, ${year}`;
};
