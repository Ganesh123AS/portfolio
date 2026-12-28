import { cn } from "cn";
import { type ReactElement, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { weeksOfMonth } from "@/core/calendar/month-grid";
import { type CalendarDate, daysInNepaliMonth, toGregorian } from "@/core/calendar/nepali-calendar";
import {
  formatGregorianDate,
  formatNepaliDate,
  localizeDigits,
  nepaliMonths,
  weekdays,
} from "@/i18n/dates";
import { useLocale } from "@/i18n/use-locale";

import { isCalendarKey, moveByKey } from "../calendar-keys";

export interface MonthGridProps {
  readonly date: CalendarDate;
  readonly onChoose: (date: CalendarDate) => void;
}

const saturday = 6;

export const MonthGrid = ({ date, onChoose }: MonthGridProps): ReactElement => {
  const { t } = useTranslation("lab");
  const locale = useLocale();
  const chosen = useRef<HTMLButtonElement>(null);
  const movedByKey = useRef(false);

  useEffect(() => {
    if (!movedByKey.current) return;
    movedByKey.current = false;
    chosen.current?.focus();
  }, [date]);

  const renderDay = (day: CalendarDate, weekday: number): ReactElement => {
    const isChosen = day.day === date.day;
    const gregorian = toGregorian(day);
    const nepaliText = formatNepaliDate(day, locale);
    return (
      <button
        type="button"
        ref={isChosen ? chosen : undefined}
        tabIndex={isChosen ? 0 : -1}
        aria-label={
          gregorian === undefined
            ? nepaliText
            : `${nepaliText}, ${formatGregorianDate(gregorian, locale)}`
        }
        className={cn(
          "grid h-13 w-full place-content-center rounded-md text-center leading-tight sm:h-15",
          isChosen ? "bg-panel text-on-panel" : "hover:bg-accent",
          !isChosen && weekday === saturday && "text-stamp",
        )}
        onClick={() => {
          onChoose(day);
        }}
        onKeyDown={(event) => {
          if (!isCalendarKey(event.key)) return;
          event.preventDefault();
          const target = moveByKey(day, event.key);
          if (target === undefined) return;
          movedByKey.current = true;
          onChoose(target);
        }}
      >
        <span className="text-lg font-semibold">{localizeDigits(day.day, locale)}</span>
        <span className={cn("text-sm", !isChosen && "text-ink-soft")}>
          {gregorian && localizeDigits(gregorian.day, locale)}
        </span>
      </button>
    );
  };

  return (
    <>
      <table role="grid" aria-label={t("dates.calendar")} className="mt-4 w-full table-fixed">
        <thead>
          <tr>
            {weekdays[locale].map(({ long, short }, weekday) => (
              <th
                key={long}
                scope="col"
                className={cn("pb-2 text-sm font-semibold", weekday === saturday && "text-stamp")}
              >
                <span aria-hidden="true">{short}</span>
                <span className="sr-only">{long}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeksOfMonth(date.year, date.month).map((week, index) => (
            <tr key={index}>
              {week.map((day, weekday) =>
                day === undefined ? (
                  <td key={weekday} />
                ) : (
                  <td key={weekday} aria-selected={day.day === date.day} className="p-0.5">
                    {renderDay(day, weekday)}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 px-2 text-ink-soft sm:px-0">
        {t("dates.length", {
          month: nepaliMonths[locale][date.month - 1] ?? "",
          year: localizeDigits(date.year, locale),
          days: localizeDigits(daysInNepaliMonth(date.year, date.month) ?? 0, locale),
        })}
      </p>
    </>
  );
};
