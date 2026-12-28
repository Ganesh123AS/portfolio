import { type ReactElement, useState } from "react";
import { useTranslation } from "react-i18next";

import { type CalendarDate, nepaliYears } from "@/core/calendar/nepali-calendar";
import { localizeDigits } from "@/i18n/dates";
import { useLocale } from "@/i18n/use-locale";

import { DateResult } from "./date-result";
import { GregorianField } from "./gregorian-field";
import { MonthGrid } from "./month-grid";
import { MonthPicker } from "./month-picker";

const firstDate: CalendarDate = { year: 2083, month: 9, day: 10 };
const resultId = "converted-date";

export const DatesDemo = (): ReactElement => {
  const { t } = useTranslation("lab");
  const locale = useLocale();
  const [date, setDate] = useState<CalendarDate>(firstDate);

  return (
    <>
      <p className="prose-width text-lg">{t("dates.hint")}</p>
      <div className="mt-8 grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,34rem)_minmax(0,1fr)]">
        <section
          aria-label={t("dates.calendar")}
          className="min-w-0 rounded-lg border bg-card p-2 sm:p-6"
        >
          <MonthPicker date={date} onChoose={setDate} />
          <MonthGrid date={date} onChoose={setDate} />
        </section>
        <div className="space-y-8">
          <DateResult id={resultId} date={date} />
          <GregorianField date={date} resultId={resultId} onChoose={setDate} />
          <p className="prose-width border-t pt-6 text-ink-soft">
            {t("dates.note", {
              first: localizeDigits(nepaliYears.first, locale),
              last: localizeDigits(nepaliYears.last, locale),
            })}
          </p>
        </div>
      </div>
    </>
  );
};
