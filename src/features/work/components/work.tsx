import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { ProjectSummary, SectionProps } from "@/core/content/types";
import { Section } from "@/shared/ui/section";

import { LeadProject } from "./lead-project";
import { ProjectLinks } from "./project-links";
import { ProjectRow } from "./project-row";
import { ProjectStatus } from "./project-status";

function isPersonal({ status }: ProjectSummary): boolean {
  return status === "public-code" || status === "in-development";
}

export function Work({ id, content }: SectionProps<"work">): ReactElement {
  const { t } = useTranslation("home");
  const [lead, ...professional] = content.projects.filter((project) => !isPersonal(project));
  const personal = content.projects.filter(isPersonal);

  return (
    <Section id={id} heading={content.heading} intro={content.intro}>
      <div className="mt-10">
        {lead !== undefined && <LeadProject project={lead} />}
        <div className="mt-6">
          {professional.map((project) => (
            <ProjectRow key={project.slug} project={project} />
          ))}
        </div>
        {personal.length > 0 && (
          <div className="grid gap-x-12 gap-y-8 border-t pt-8 md:grid-cols-3">
            <h3 className="text-xl font-bold md:col-span-3">{t("work.personal")}</h3>
            {personal.map((project) => (
              <article key={project.slug}>
                <h4 className="font-display text-xl font-bold">{project.name}</h4>
                <p className="mt-1.5 mb-3">{project.summary}</p>
                <ProjectStatus status={project.status} />
                <div className="mt-1">
                  <ProjectLinks project={project} />
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </Section>
  );
}
