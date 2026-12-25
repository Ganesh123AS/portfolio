import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { SectionProps } from "@/core/content/types";
import { Section } from "@/shared/ui/section";

import { LeadProject } from "./lead-project";
import { ProjectRow } from "./project-row";
import { ProjectStatus } from "./project-status";

export function Work({ id, content }: SectionProps<"work">): ReactElement {
  const { t } = useTranslation("home");
  const [lead, ...others] = content.projects;
  const detailed = others.filter((project) => project.tier !== "short");
  const short = others.filter((project) => project.tier === "short");

  return (
    <Section id={id} heading={content.heading} intro={content.intro}>
      <div className="mt-10">
        {lead !== undefined && <LeadProject project={lead} />}
        <div className="mt-6">
          {detailed.map((project) => (
            <ProjectRow key={project.slug} project={project} />
          ))}
        </div>
        <div className="grid gap-x-12 gap-y-8 border-t pt-8 md:grid-cols-2">
          <h3 className="text-xl font-bold md:col-span-2">{t("work.otherWork")}</h3>
          {short.map((project) => (
            <article key={project.slug}>
              <h4 className="font-display text-xl font-bold">{project.name}</h4>
              <p className="mt-1.5">{project.summary}</p>
              <p className="mt-2 mb-3 text-ink-soft">
                {[project.role, project.organisation, project.dates].filter(Boolean).join(", ")}
              </p>
              <ProjectStatus status={project.status} />
            </article>
          ))}
        </div>
      </div>
    </Section>
  );
}
