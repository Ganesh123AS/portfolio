import { ChevronDown } from "lucide-react";
import { type ReactElement, useState } from "react";
import { useTranslation } from "react-i18next";

import type { Job } from "@/core/content/types";
import { formatYearMonth, localizeDigits } from "@/i18n/dates";
import { useLocale } from "@/i18n/use-locale";
import { Button } from "@/shared/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/shared/ui/collapsible";

const alwaysShown = 3;

interface PointListProps {
  readonly points: readonly string[];
}

function PointList({ points }: PointListProps): ReactElement {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-engrave">
      {points.map((point) => (
        <li key={point}>{point}</li>
      ))}
    </ul>
  );
}

export interface JobEntryProps {
  readonly job: Job;
}

export function JobEntry({ job }: JobEntryProps): ReactElement {
  const { t } = useTranslation("home");
  const locale = useLocale();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const rest = job.points.slice(alwaysShown);
  const end = job.end === undefined ? t("experience.present") : formatYearMonth(job.end, locale);

  return (
    <article className="grid gap-x-10 gap-y-3 border-t py-8 md:grid-cols-[minmax(0,2fr)_minmax(0,5fr)]">
      <div>
        <h3 className="text-2xl font-bold">{job.company}</h3>
        <p className="font-semibold">{job.title}</p>
        <p className="mt-1 text-ink-soft">
          {t("experience.range", { start: formatYearMonth(job.start, locale), end })}
        </p>
        <p className="text-ink-soft">{job.place}</p>
      </div>
      <div className="max-w-[70ch]">
        <PointList points={job.points.slice(0, alwaysShown)} />
        {rest.length > 0 && (
          <Collapsible open={isOpen} onOpenChange={setIsOpen}>
            <CollapsibleContent forceMount hidden={!isOpen} className="pt-2">
              <PointList points={rest} />
            </CollapsibleContent>
            <CollapsibleTrigger asChild>
              <Button variant="link" className="mt-1 -ml-3 px-3">
                {isOpen
                  ? t("experience.less")
                  : t("experience.more", { total: localizeDigits(rest.length, locale) })}
                <span className="sr-only">: {job.company}</span>
                <ChevronDown aria-hidden="true" className={isOpen ? "rotate-180" : undefined} />
              </Button>
            </CollapsibleTrigger>
          </Collapsible>
        )}
        {job.stack.length > 0 && <p className="mt-2 text-ink-soft">{job.stack.join(", ")}</p>}
      </div>
    </article>
  );
}
