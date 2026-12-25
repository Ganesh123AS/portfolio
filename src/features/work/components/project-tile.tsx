import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ReactElement } from "react";

import type { ProjectSummary } from "@/core/content/types";
import { LocalLink } from "@/i18n/local-link";
import { TagList } from "@/shared/ui/tag-list";

import { ProjectDrawing } from "./project-drawing";

export interface ProjectTileProps {
  readonly project: ProjectSummary;
}

const shownTags = 4;
const coverTile = "outline-none after:absolute after:inset-0";

export function ProjectTile({ project }: ProjectTileProps): ReactElement {
  const { slug, name, summary, links } = project;
  const site = links.find((link) => link.kind === "site");
  const isCaseStudy = project.tier === "case-study";
  const Arrow = isCaseStudy ? ArrowRight : ArrowUpRight;

  function renderName(): ReactElement | string {
    if (isCaseStudy) {
      return (
        <LocalLink to={`/work/${slug}`} className={coverTile}>
          {name}
        </LocalLink>
      );
    }
    if (site === undefined) return name;
    return (
      <a href={site.href} className={coverTile}>
        {name}
      </a>
    );
  }

  return (
    <li className="py-[5svh] first:pt-0">
      <article className="flight-card group relative grid items-center gap-x-10 gap-y-6 rounded-xl border bg-surface p-4 has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-ink md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:p-6">
        <ProjectDrawing slug={slug} />
        <div className="px-1 pb-2 md:pr-6">
          <h3 className="text-3xl leading-tight font-bold lg:text-5xl">{renderName()}</h3>
          <p className="mt-4 text-lg leading-snug">{summary}</p>
          <TagList tags={project.stack.slice(0, shownTags)} className="mt-5" />
          {(isCaseStudy || site !== undefined) && (
            <span className="mt-6 grid size-12 place-items-center rounded-full bg-panel text-on-panel group-hover:translate-x-2 motion-safe:transition-transform motion-safe:duration-300">
              <Arrow aria-hidden="true" className="size-5" />
            </span>
          )}
        </div>
      </article>
    </li>
  );
}
