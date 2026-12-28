import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { ProjectSummary } from "@/core/content/types";
import { TagList } from "@/shared/ui/tag-list";

import { ProjectDrawing } from "./project-drawing";
import { ProjectLinks } from "./project-links";
import { ProjectStatus } from "./project-status";

export interface LeadProjectProps {
  readonly project: ProjectSummary;
}

export const LeadProject = ({ project }: LeadProjectProps): ReactElement => {
  const { t } = useTranslation("home");
  return (
    <article className="group grid items-center gap-x-12 gap-y-8 rounded-xl border bg-surface p-4 md:p-8 lg:grid-cols-2">
      <ProjectDrawing slug={project.slug} className="lg:order-last" />
      <div>
        <ProjectStatus status={project.status} />
        <h3 className="mt-4 text-4xl font-bold md:text-6xl">{project.name}</h3>
        <p className="mt-4 max-w-[46ch] text-xl">{project.summary}</p>
        {"problem" in project && (
          <p className="mt-4 max-w-[58ch] text-ink-soft">{project.problem}</p>
        )}
        <dl className="mt-6 grid max-w-3xl gap-x-6 gap-y-3 sm:grid-cols-[auto_1fr]">
          <dt className="text-ink-soft">{t("work.role")}</dt>
          <dd>{project.role}</dd>
          <dt className="text-ink-soft">{t("work.stack")}</dt>
          <dd>
            <TagList tags={project.stack} />
          </dd>
        </dl>
        <div className="mt-5">
          <ProjectLinks project={project} />
        </div>
      </div>
    </article>
  );
};
