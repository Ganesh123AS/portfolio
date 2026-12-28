import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { addMonths } from "@/core/calendar/month-grid";
import { type CalendarDate, nepaliYears } from "@/core/calendar/nepali-calendar";
import { localizeDigits, nepaliMonths } from "@/i18n/dates";
import { useLocale } from "@/i18n/use-locale";
import { Button } from "@/shared/ui/button";
import { NativeSelect, NativeSelectOption } from "@/shared/ui/native-select";

export interface MonthPickerProps {
  readonly date: CalendarDate;
  readonly onChoose: (date: CalendarDate) => void;
}

const years = Array.from(
  { length: nepaliYears.last - nepaliYears.first + 1 },
  (_, index) => nepaliYears.first + index,
);

export const MonthPicker = ({ date, onChoose }: MonthPickerProps): ReactElement => {
  const { t } = useTranslation("lab");
  const locale = useLocale();

  const renderStep = (months: -1 | 1): ReactElement => {
    const target = addMonths(date, months);
    const Icon = months === 1 ? ChevronRight : ChevronLeft;
    return (
      <Button
        variant="ghost"
        size="icon"
        aria-label={months === 1 ? t("dates.next") : t("dates.previous")}
        aria-disabled={target === undefined}
        className="aria-disabled:opacity-50"
        onClick={() => {
          if (target !== undefined) onChoose(target);
        }}
      >
        <Icon aria-hidden="true" />
      </Button>
    );
  };

  const goTo = (change: Partial<Pick<CalendarDate, "year" | "month">>): void => {
    const target = addMonths({ ...date, ...change }, 0);
    if (target !== undefined) onChoose(target);
  };

  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-2">
      {renderStep(-1)}
      <NativeSelect
        aria-label={t("dates.month")}
        value={date.month}
        onChange={(event) => {
          goTo({ month: Number(event.target.value) });
        }}
      >
        {nepaliMonths[locale].map((name, index) => (
          <NativeSelectOption key={name} value={index + 1}>
            {name}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      <NativeSelect
        aria-label={t("dates.year")}
        value={date.year}
        onChange={(event) => {
          goTo({ year: Number(event.target.value) });
        }}
      >
        {years.map((year) => (
          <NativeSelectOption key={year} value={year}>
            {localizeDigits(year, locale)}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      {renderStep(1)}
    </div>
  );
};
