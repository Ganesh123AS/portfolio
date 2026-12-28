import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { Job } from "@/core/content/types";
import { formatYearMonth } from "@/i18n/dates";
import { useLocale } from "@/i18n/use-locale";
import { TagList } from "@/shared/ui/tag-list";

export interface JobEntryProps {
  readonly job: Job;
}

export const JobEntry = ({ job }: JobEntryProps): ReactElement => {
  const { t } = useTranslation("home");
  const locale = useLocale();
  const end = job.end === undefined ? t("experience.present") : formatYearMonth(job.end, locale);

  return (
    <article className="grid gap-x-10 gap-y-5 md:grid-cols-[minmax(0,2fr)_minmax(0,5fr)]">
      <div>
        <h3 className="text-3xl leading-tight font-bold">{job.company}</h3>
        <p className="mt-2 text-lg font-semibold">{job.title}</p>
        <p className="text-ink-soft">
          {t("experience.range", { start: formatYearMonth(job.start, locale), end })}
        </p>
        <p className="text-ink-soft">{job.place}</p>
      </div>
      <div className="max-w-[70ch]">
        <ul className="list-disc space-y-2 pl-5 marker:text-engrave">
          {job.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <TagList tags={job.stack} className="mt-6" />
      </div>
    </article>
  );
};
