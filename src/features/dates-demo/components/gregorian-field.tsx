import { CalendarCheck } from "lucide-react";
import { type ReactElement, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  type CalendarDate,
  formatIsoDate,
  nepaliYears,
  parseIsoDate,
  toGregorian,
  toNepali,
} from "@/core/calendar/nepali-calendar";
import { formatGregorianDate } from "@/i18n/dates";
import { useLocale } from "@/i18n/use-locale";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";

export interface GregorianFieldProps {
  readonly date: CalendarDate;
  readonly resultId: string;
  readonly onChoose: (date: CalendarDate) => void;
}

interface Draft {
  readonly writtenAt: string;
  readonly text: string;
}

const earliest = toGregorian({ year: nepaliYears.first, month: 1, day: 1 });
const latest = toGregorian({ year: nepaliYears.last, month: 12, day: 30 });

export const GregorianField = ({ date, resultId, onChoose }: GregorianFieldProps): ReactElement => {
  const { t } = useTranslation("lab");
  const locale = useLocale();
  const [draft, setDraft] = useState<Draft | undefined>(undefined);
  const gregorian = toGregorian(date);
  const current = gregorian === undefined ? "" : formatIsoDate(gregorian);
  const isWrong = draft?.writtenAt === current;

  const choose = (text: string): void => {
    const written = parseIsoDate(text);
    const converted = written && toNepali(written);
    setDraft(converted === undefined ? { writtenAt: current, text } : undefined);
    if (converted !== undefined) onChoose(converted);
  };

  const chooseToday = (): void => {
    const now = new Date();
    choose(
      formatIsoDate({ year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() }),
    );
  };

  return (
    <div className="space-y-2">
      <Label htmlFor="gregorian-date">{t("dates.convert")}</Label>
      <div className="flex flex-wrap gap-3">
        <Input
          id="gregorian-date"
          type="date"
          className="w-48"
          min={earliest && formatIsoDate(earliest)}
          max={latest && formatIsoDate(latest)}
          value={isWrong ? draft.text : current}
          aria-invalid={isWrong}
          aria-describedby={isWrong ? "gregorian-problem" : resultId}
          onChange={(event) => {
            choose(event.target.value);
          }}
        />
        <Button variant="outline" onClick={chooseToday}>
          <CalendarCheck aria-hidden="true" />
          {t("dates.today")}
        </Button>
      </div>
      {isWrong && earliest !== undefined && latest !== undefined && (
        <p id="gregorian-problem" className="text-stamp">
          {t("dates.problem", {
            first: formatGregorianDate(earliest, locale),
            last: formatGregorianDate(latest, locale),
          })}
        </p>
      )}
    </div>
  );
};
