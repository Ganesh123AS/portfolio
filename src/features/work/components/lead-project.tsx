import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { ProjectSummary } from "@/core/content/types";
import { Guilloche } from "@/shared/guilloche";

import { ProjectLinks } from "./project-links";
import { ProjectStatus } from "./project-status";

export interface LeadProjectProps {
  readonly project: ProjectSummary;
}

export function LeadProject({ project }: LeadProjectProps): ReactElement {
  const { t } = useTranslation("home");
  return (
    <article className="relative isolate overflow-hidden rounded-lg border bg-card p-6 md:p-10">
      <Guilloche
        seed={project.slug}
        detail="large"
        className="absolute -top-24 -right-28 -z-10 size-96 opacity-50 md:-right-10 md:size-[34rem]"
      />
      <ProjectStatus status={project.status} />
      <h3 className="mt-4 text-4xl font-bold md:text-6xl">{project.name}</h3>
      <p className="mt-4 max-w-[46ch] text-xl">{project.summary}</p>
      {"problem" in project && <p className="mt-4 max-w-[58ch] text-ink-soft">{project.problem}</p>}
      <dl className="mt-6 grid max-w-3xl gap-x-6 gap-y-1 sm:grid-cols-[auto_1fr]">
        <dt className="text-ink-soft">{t("work.role")}</dt>
        <dd>{project.role}</dd>
        <dt className="text-ink-soft">{t("work.stack")}</dt>
        <dd>{project.stack.join(", ")}</dd>
      </dl>
      <div className="mt-5">
        <ProjectLinks project={project} />
      </div>
    </article>
  );
}
