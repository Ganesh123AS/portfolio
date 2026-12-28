import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import {
  type CalendarDate,
  formatIsoDate,
  toGregorian,
  weekdayOf,
} from "@/core/calendar/nepali-calendar";
import { formatGregorianDate, formatNepaliDate, weekdays } from "@/i18n/dates";
import { useLocale } from "@/i18n/use-locale";

export interface DateResultProps {
  readonly id: string;
  readonly date: CalendarDate;
}

export const DateResult = ({ id, date }: DateResultProps): ReactElement | undefined => {
  const { t } = useTranslation("lab");
  const locale = useLocale();
  const gregorian = toGregorian(date);
  if (gregorian === undefined) return undefined;

  return (
    <dl id={id} className="space-y-5">
      <div>
        <dt className="font-semibold text-ink-soft">{t("dates.nepali")}</dt>
        <dd className="font-display text-3xl font-bold md:text-4xl">
          {formatNepaliDate(date, locale)}
        </dd>
      </div>
      <div>
        <dt className="font-semibold text-ink-soft">{t("dates.gregorian")}</dt>
        <dd className="font-display text-3xl font-bold md:text-4xl">
          <time dateTime={formatIsoDate(gregorian)}>{formatGregorianDate(gregorian, locale)}</time>
        </dd>
      </div>
      <div>
        <dt className="font-semibold text-ink-soft">{t("dates.weekday")}</dt>
        <dd className="text-xl">{weekdays[locale][weekdayOf(gregorian)]?.long}</dd>
      </div>
    </dl>
  );
};
