import { addDays, addMonths } from "@/core/calendar/month-grid";
import { type CalendarDate, toGregorian, weekdayOf } from "@/core/calendar/nepali-calendar";

const moves: Readonly<Record<string, (date: CalendarDate) => CalendarDate | undefined>> = {
  ArrowLeft: (date) => addDays(date, -1),
  ArrowRight: (date) => addDays(date, 1),
  ArrowUp: (date) => addDays(date, -7),
  ArrowDown: (date) => addDays(date, 7),
  Home: (date) => addDays(date, -weekdayIn(date)),
  End: (date) => addDays(date, 6 - weekdayIn(date)),
  PageUp: (date) => addMonths(date, -1),
  PageDown: (date) => addMonths(date, 1),
};

function weekdayIn(date: CalendarDate): number {
  const gregorian = toGregorian(date);
  return gregorian === undefined ? 0 : weekdayOf(gregorian);
}

export function isCalendarKey(key: string): boolean {
  return Object.hasOwn(moves, key);
}

export function moveByKey(date: CalendarDate, key: string): CalendarDate | undefined {
  return moves[key]?.(date);
}
