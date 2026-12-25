import { cn } from "cn";
import type { ReactElement } from "react";

import type { ProjectSummary } from "@/core/content/types";
import { toneClasses } from "@/shared/ui/tones";

import { lookOf } from "../project-look";
import { ProjectDrawing } from "./project-drawing";
import { ProjectLinks } from "./project-links";
import { ProjectStatus } from "./project-status";

export interface ProjectRowProps {
  readonly project: ProjectSummary;
}

export function ProjectRow({ project }: ProjectRowProps): ReactElement {
  return (
    <article className="group grid items-center gap-x-10 gap-y-5 py-6 md:grid-cols-[18rem_minmax(0,1fr)] lg:grid-cols-[24rem_minmax(0,1fr)_15rem]">
      <div className={cn("note rounded-xl p-5", toneClasses[lookOf(project.slug).tone])}>
        <ProjectDrawing slug={project.slug} />
      </div>
      <div>
        <h3 className="text-3xl font-bold md:text-4xl">{project.name}</h3>
        <p className="mt-2 max-w-[60ch]">{project.summary}</p>
        <div className="mt-2">
          <ProjectLinks project={project} />
        </div>
      </div>
      <div className="md:col-start-2 lg:col-start-3 lg:row-start-1">
        <ProjectStatus status={project.status} />
        <p className="mt-3 font-semibold">{project.role}</p>
        {project.organisation !== undefined && <p>{project.organisation}</p>}
        {project.stack.length > 0 && (
          <p className="mt-1 text-ink-soft">{project.stack.join(", ")}</p>
        )}
      </div>
    </article>
  );
}
