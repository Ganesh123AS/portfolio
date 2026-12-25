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

  test("every year is as long as a solar year and starts in the middle of April", () => {
    for (let year = nepaliYears.first; year <= nepaliYears.last; year += 1) {
      const months = Array.from({ length: 12 }, (_, index) => daysInNepaliMonth(year, index + 1));
      const total = months.reduce<number>((sum, days) => sum + (days ?? 0), 0);
      expect([365, 366], `length of ${year}`).toContain(total);

      const newYear = toGregorian(date(year, 1, 1));
      expect(newYear, `start of ${year}`).toMatchObject({ year: year - 57, month: 4 });
      expect([13, 14, 15], `start of ${year}`).toContain(newYear?.day);
    }
  });

  test.each([
    [2000, date(1943, 4, 14)],
    [2077, date(2020, 4, 13)],
    [2080, date(2023, 4, 14)],
    [2081, date(2024, 4, 13)],
    [2082, date(2025, 4, 14)],
    [2087, date(2030, 4, 14)],
  ])("the year %i starts on the published day", (year, start) => {
    expect(toGregorian(date(year, 1, 1))).toEqual(start);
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
