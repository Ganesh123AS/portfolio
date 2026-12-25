import { describe, expect, test } from "vitest";

import {
  type CalendarDate,
  daysInNepaliMonth,
  isNepaliDate,
  nepaliYears,
  toGregorian,
  toNepali,
  weekdayOf,
} from "@/core/calendar/nepali-calendar";

const date = (year: number, month: number, day: number): CalendarDate => ({ year, month, day });

describe("Nepali calendar", () => {
  test("25 December 2026 is 10 Poush 2083", () => {
    expect(toNepali(date(2026, 12, 25))).toEqual(date(2083, 9, 10));
    expect(toGregorian(date(2083, 9, 10))).toEqual(date(2026, 12, 25));
  });

  test("starts on 13 April 1913", () => {
    expect(toNepali(date(1913, 4, 13))).toEqual(date(nepaliYears.first, 1, 1));
    expect(toNepali(date(1913, 4, 12))).toBeUndefined();
  });

  test("goes there and back for every month in the data", () => {
    for (let year = nepaliYears.first; year <= nepaliYears.last; year += 1) {
      for (let month = 1; month <= 12; month += 1) {
        const last = daysInNepaliMonth(year, month) ?? 0;
        for (const day of [1, last]) {
          const start = date(year, month, day);
          const converted = toGregorian(start);
          expect(converted && toNepali(converted)).toEqual(start);
        }
      }
    }
  });

  test.each([
    date(2083, 13, 1),
    date(2083, 1, 33),
    date(2083, 1, 0),
    date(1960, 1, 1),
    date(2083, 1, 1.5),
  ])("refuses $year-$month-$day", (impossible) => {
    expect(isNepaliDate(impossible)).toBe(false);
    expect(toGregorian(impossible)).toBeUndefined();
  });

  test("refuses a Gregorian date that does not exist", () => {
    expect(toNepali(date(2026, 2, 30))).toBeUndefined();
  });

  test("25 December 2026 is a Friday", () => {
    expect(weekdayOf(date(2026, 12, 25))).toBe(5);
  });
});
