import type { ReactElement } from "react";

import type { ProjectSummary } from "@/core/content/types";
import { Guilloche } from "@/shared/guilloche";

import { ProjectLinks } from "./project-links";
import { ProjectStatus } from "./project-status";

export interface ProjectRowProps {
  readonly project: ProjectSummary;
}

export function ProjectRow({ project }: ProjectRowProps): ReactElement {
  return (
    <article className="grid gap-x-8 gap-y-4 border-t py-8 md:grid-cols-[6rem_minmax(0,1fr)] lg:grid-cols-[6rem_minmax(0,1fr)_17rem]">
      <Guilloche seed={project.slug} className="size-16 md:size-24" />
      <div>
        <h3 className="text-2xl font-bold md:text-3xl">{project.name}</h3>
        <p className="mt-2 max-w-[60ch]">
          {"problem" in project ? project.problem : project.summary}
        </p>
        <div className="mt-2">
          <ProjectLinks project={project} />
        </div>
      </div>
      <div className="md:col-start-2 lg:col-start-3 lg:row-start-1">
        <ProjectStatus status={project.status} />
        <p className="mt-3 font-semibold">{project.role}</p>
        {project.organisation !== undefined && <p>{project.organisation}</p>}
        <p className="mt-1 text-ink-soft">{project.stack.join(", ")}</p>
      </div>
    </article>
  );
}
