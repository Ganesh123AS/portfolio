import { firstNepaliYear, monthLengths } from "./month-lengths";

export interface CalendarDate {
  readonly year: number;
  readonly month: number;
  readonly day: number;
}

const millisecondsPerDay = 86_400_000;
const firstDay = Date.UTC(1913, 3, 13) / millisecondsPerDay;

const yearStarts: readonly number[] = monthLengths.reduce<number[]>(
  (starts, months) => {
    const length = months.reduce((total, days) => total + days, 0);
    return [...starts, (starts.at(-1) ?? 0) + length];
  },
  [0],
);

export const nepaliYears = {
  first: firstNepaliYear,
  last: firstNepaliYear + monthLengths.length - 1,
} as const;

export function daysInNepaliMonth(year: number, month: number): number | undefined {
  return monthLengths[year - firstNepaliYear]?.[month - 1];
}

export function isNepaliDate({ year, month, day }: CalendarDate): boolean {
  const days = daysInNepaliMonth(year, month);
  return days !== undefined && Number.isInteger(day) && day >= 1 && day <= days;
}

export function isGregorianDate({ year, month, day }: CalendarDate): boolean {
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

export function toNepali(date: CalendarDate): CalendarDate | undefined {
  if (!isGregorianDate(date)) return undefined;
  const elapsed = Date.UTC(date.year, date.month - 1, date.day) / millisecondsPerDay - firstDay;
  const lastDay = yearStarts.at(-1) ?? 0;
  if (elapsed < 0 || elapsed >= lastDay) return undefined;

  const yearIndex = yearStarts.findLastIndex((start) => start <= elapsed);
  let rest = elapsed - (yearStarts[yearIndex] ?? 0);
  let month = 1;
  for (const days of monthLengths[yearIndex] ?? []) {
    if (rest < days) break;
    rest -= days;
    month += 1;
  }
  return { year: firstNepaliYear + yearIndex, month, day: rest + 1 };
}

export function toGregorian(date: CalendarDate): CalendarDate | undefined {
  if (!isNepaliDate(date)) return undefined;
  const yearIndex = date.year - firstNepaliYear;
  const earlierMonths = (monthLengths[yearIndex] ?? []).slice(0, date.month - 1);
  const elapsed =
    (yearStarts[yearIndex] ?? 0) +
    earlierMonths.reduce((total, days) => total + days, date.day - 1);
  const result = new Date((firstDay + elapsed) * millisecondsPerDay);
  return {
    year: result.getUTCFullYear(),
    month: result.getUTCMonth() + 1,
    day: result.getUTCDate(),
  };
}

export function weekdayOf({ year, month, day }: CalendarDate): number {
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function formatIsoDate({ year, month, day }: CalendarDate): string {
  return [
    String(year).padStart(4, "0"),
    String(month).padStart(2, "0"),
    String(day).padStart(2, "0"),
  ].join("-");
}

export function parseIsoDate(text: string): CalendarDate | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (match === null) return undefined;
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
}
