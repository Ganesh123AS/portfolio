import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { SectionProps } from "@/core/content/types";
import { formatYearMonth } from "@/i18n/dates";
import { useLocale } from "@/i18n/use-locale";
import { Section } from "@/shared/ui/section";

import { JobEntry } from "./job-entry";

export function Experience({ id, content }: SectionProps<"experience">): ReactElement {
  const { t } = useTranslation("home");
  const locale = useLocale();
  return (
    <Section id={id} heading={content.heading}>
      <div className="mt-10">
        {content.jobs.map((job) => (
          <JobEntry key={job.company} job={job} />
        ))}
        <div className="grid gap-x-10 gap-y-3 border-t py-8 md:grid-cols-[minmax(0,2fr)_minmax(0,5fr)]">
          <h3 className="text-2xl font-bold">{t("experience.education")}</h3>
          <ul className="space-y-4">
            {content.education.map((item) => (
              <li key={item.award}>
                <p className="font-semibold">{item.award}</p>
                <p className="text-ink-soft">
                  {item.place},{" "}
                  {t("experience.range", {
                    start: formatYearMonth(item.start, locale),
                    end: formatYearMonth(item.end, locale),
                  })}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
