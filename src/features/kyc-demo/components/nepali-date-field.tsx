import { type ReactElement, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  daysInNepaliMonth,
  formatIsoDate,
  nepaliYears,
  parseIsoDate,
  toGregorian,
} from "@/core/calendar/nepali-calendar";
import type { FieldProps } from "@/core/kyc/field-props";
import { formatGregorianDate, localizeDigits, nepaliMonths } from "@/i18n/dates";
import { useLocale } from "@/i18n/use-locale";
import { FieldLegend, FieldSet } from "@/shared/ui/field";
import { NativeSelect, NativeSelectOption } from "@/shared/ui/native-select";

import { fieldId } from "../field-id";
import { useProblemText } from "../use-problem-text";
import { FieldNotes } from "./field-notes";

interface DateParts {
  readonly year: number;
  readonly month: number;
  readonly day: number;
}

type PartName = keyof DateParts;

const nothingChosen: DateParts = { year: 0, month: 0, day: 0 };
const longestMonth = 32;

const years = Array.from(
  { length: nepaliYears.last - nepaliYears.first + 1 },
  (_, index) => nepaliYears.first + index,
);

const countTo = (last: number): readonly number[] => {
  return Array.from({ length: last }, (_, index) => index + 1);
};

export const NepaliDateField = ({
  path,
  field,
  value,
  problems,
  mark,
  onChange,
}: FieldProps<"nepali-date">): ReactElement => {
  const { t } = useTranslation("lab");
  const locale = useLocale();
  const [draft, setDraft] = useState<DateParts>(nothingChosen);
  const problem = useProblemText(field.kind, problems[path]);
  const id = fieldId(path);
  const notesId = `${id}-notes`;

  const chosen = parseIsoDate(value) ?? draft;
  const days = daysInNepaliMonth(chosen.year, chosen.month) ?? longestMonth;
  const gregorian = toGregorian(chosen);

  const choose = (name: PartName, part: number): void => {
    const next = { ...chosen, [name]: part };
    const most = daysInNepaliMonth(next.year, next.month) ?? longestMonth;
    const fitted = next.day > most ? { ...next, day: 0 } : next;
    const isWhole = fitted.year > 0 && fitted.month > 0 && fitted.day > 0;
    setDraft(fitted);
    onChange(isWhole ? formatIsoDate(fitted) : "");
  };

  const options: Readonly<Record<PartName, readonly (readonly [number, string])[]>> = {
    year: years.map((year) => [year, localizeDigits(year, locale)]),
    month: nepaliMonths[locale].map((month, index) => [index + 1, month]),
    day: countTo(days).map((day) => [day, localizeDigits(day, locale)]),
  };

  return (
    <FieldSet className="gap-2" aria-describedby={notesId}>
      <FieldLegend variant="label" className="mb-2 text-base">
        {field.label}{" "}
        {!field.required && (
          <span className="font-normal text-ink-soft">{t("kyc.form.optional")}</span>
        )}
      </FieldLegend>
      <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,6fr)_minmax(0,4fr)] gap-2">
        {(["year", "month", "day"] as const).map((name) => (
          <NativeSelect
            key={name}
            id={name === "year" ? id : `${id}-${name}`}
            aria-label={t(`kyc.form.${name}`)}
            aria-invalid={problem !== undefined}
            className="pl-2.5"
            value={chosen[name]}
            onChange={(event) => {
              choose(name, Number(event.target.value));
            }}
          >
            <NativeSelectOption value={0}>{t(`kyc.form.${name}`)}</NativeSelectOption>
            {options[name].map(([number, label]) => (
              <NativeSelectOption key={number} value={number}>
                {label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        ))}
      </div>
      <FieldNotes
        id={notesId}
        mark={mark}
        hint={
          gregorian && t("kyc.form.gregorian", { date: formatGregorianDate(gregorian, locale) })
        }
        problem={problem}
      />
    </FieldSet>
  );
};
