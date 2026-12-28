import { Tabs } from "radix-ui";
import { type ReactElement, useState } from "react";
import { useTranslation } from "react-i18next";

import type { Job } from "@/core/content/types";
import { localizeDigits } from "@/i18n/dates";
import { useLocale } from "@/i18n/use-locale";

import { buildCareerScale } from "../career-scale";
import { JobEntry } from "./job-entry";

export interface CareerTimelineProps {
  readonly jobs: readonly Job[];
}

export const CareerTimeline = ({ jobs }: CareerTimelineProps): ReactElement => {
  const { t } = useTranslation("home");
  const locale = useLocale();
  const [today] = useState<Date>(() => new Date());
  const [chosen, setChosen] = useState<string>(jobs[0]?.company ?? "");
  const { bars, years } = buildCareerScale(jobs, today);

  return (
    <Tabs.Root orientation="vertical" value={chosen} onValueChange={setChosen}>
      <div className="relative">
        <div aria-hidden="true" className="absolute inset-y-0 right-0 left-0 md:left-56">
          {years.map(({ year, left }) => (
            <span
              key={year}
              className="absolute inset-y-0 border-l pl-2 font-mono text-sm text-ink-soft"
              style={{ left: `${left}%` }}
            >
              {localizeDigits(year, locale)}
            </span>
          ))}
        </div>
        <Tabs.List aria-label={t("experience.choose")} className="relative pt-9">
          {jobs.map((job, index) => (
            <Tabs.Trigger
              key={job.company}
              value={job.company}
              className="group grid w-full items-center gap-y-1 py-2 text-left md:grid-cols-[14rem_minmax(0,1fr)]"
            >
              <span className="font-display text-xl font-semibold text-ink-soft group-hover:text-ink group-data-[state=active]:text-ink">
                {job.company}
              </span>
              <span className="relative block h-9 md:h-12">
                <span
                  className="absolute inset-y-0 min-w-2 rounded-md bg-line transition-colors duration-300 group-hover:bg-ink-soft group-data-[state=active]:bg-panel"
                  style={{
                    left: `${bars[index]?.left ?? 0}%`,
                    width: `${bars[index]?.width ?? 0}%`,
                  }}
                />
              </span>
            </Tabs.Trigger>
          ))}
        </Tabs.List>
      </div>
      {jobs.map((job) => (
        <Tabs.Content
          key={job.company}
          forceMount
          value={job.company}
          hidden={job.company !== chosen}
          className="mt-8 rounded-xl bg-surface p-5 motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in motion-safe:slide-in-from-bottom-3 md:p-9"
        >
          <JobEntry job={job} />
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
};
