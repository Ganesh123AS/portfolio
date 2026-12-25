import { cn } from "cn";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ReactElement } from "react";

import type { ProjectSummary } from "@/core/content/types";
import { LocalLink } from "@/i18n/local-link";
import { toneClasses } from "@/shared/ui/tones";

import { lookOf } from "../project-look";
import { ProjectDrawing } from "./project-drawing";

export interface ProjectTileProps {
  readonly project: ProjectSummary;
  readonly className?: string | undefined;
}

const coverTile = "outline-none after:absolute after:inset-0";

export function ProjectTile({ project, className }: ProjectTileProps): ReactElement {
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
    <li
      className={cn(
        "note rise group relative flex flex-col justify-between overflow-hidden rounded-xl has-[a:focus-visible]:outline-4 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-current",
        toneClasses[lookOf(slug).tone],
        className,
      )}
    >
      <ProjectDrawing slug={slug} className="mx-auto mt-6 w-[88%] max-w-xl" />
      <div className="flex items-end justify-between gap-6 p-5 md:p-7">
        <div>
          <h3 className="text-3xl leading-tight font-bold md:text-4xl">{renderName()}</h3>
          <p className="mt-2 max-w-[48ch] text-lg leading-snug">{summary}</p>
        </div>
        {(isCaseStudy || site !== undefined) && (
          <Arrow
            aria-hidden="true"
            className="size-9 shrink-0 motion-safe:transition-transform motion-safe:duration-300 group-hover:translate-x-1.5"
          />
        )}
      </div>
    </li>
  );
}
