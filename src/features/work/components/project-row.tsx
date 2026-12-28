import type { ReactElement } from "react";

import type { ProjectSummary } from "@/core/content/types";
import { TagList } from "@/shared/ui/tag-list";

import { ProjectDrawing } from "./project-drawing";
import { ProjectLinks } from "./project-links";
import { ProjectStatus } from "./project-status";

export interface ProjectRowProps {
  readonly project: ProjectSummary;
}

export const ProjectRow = ({ project }: ProjectRowProps): ReactElement => {
  return (
    <article className="group rise grid items-center gap-x-14 gap-y-6 py-10 lg:grid-cols-2">
      <ProjectDrawing slug={project.slug} />
      <div className="lg:group-even:order-first">
        <ProjectStatus status={project.status} />
        <h3 className="mt-3 text-3xl leading-tight font-bold md:text-5xl">{project.name}</h3>
        <p className="mt-3 max-w-[60ch] text-lg">{project.summary}</p>
        <p className="mt-3 font-semibold">{project.role}</p>
        {project.organisation !== undefined && (
          <p className="text-ink-soft">{project.organisation}</p>
        )}
        <TagList tags={project.stack} className="mt-4" />
        <div className="mt-3">
          <ProjectLinks project={project} />
        </div>
      </div>
    </article>
  );
};
