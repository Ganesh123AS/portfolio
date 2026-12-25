import {
  type CalendarDate,
  daysInNepaliMonth,
  toGregorian,
  toNepali,
  weekdayOf,
} from "./nepali-calendar";

const daysInWeek = 7;
const monthsInYear = 12;

export type Week = readonly (CalendarDate | undefined)[];

export function addDays(date: CalendarDate, days: number): CalendarDate | undefined {
  const start = toGregorian(date);
  if (start === undefined) return undefined;
  const moved = new Date(Date.UTC(start.year, start.month - 1, start.day + days));
  return toNepali({
    year: moved.getUTCFullYear(),
    month: moved.getUTCMonth() + 1,
    day: moved.getUTCDate(),
  });
}

export function addMonths(date: CalendarDate, months: number): CalendarDate | undefined {
  const index = date.year * monthsInYear + date.month - 1 + months;
  const year = Math.floor(index / monthsInYear);
  const month = (index % monthsInYear) + 1;
  const days = daysInNepaliMonth(year, month);
  return days === undefined ? undefined : { year, month, day: Math.min(date.day, days) };
}

export function weeksOfMonth(year: number, month: number): readonly Week[] {
  const start = toGregorian({ year, month, day: 1 });
  const days = daysInNepaliMonth(year, month);
  if (start === undefined || days === undefined) return [];

  const before = weekdayOf(start);
  const weeks = Math.ceil((before + days) / daysInWeek);
  return Array.from({ length: weeks }, (_, week) =>
    Array.from({ length: daysInWeek }, (_, weekday) => {
      const day = week * daysInWeek + weekday - before + 1;
      return day >= 1 && day <= days ? { year, month, day } : undefined;
    }),
  );
}
