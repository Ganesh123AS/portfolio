import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { SectionProps } from "@/core/content/types";
import { ArcBand } from "@/shared/ui/arc-band";
import { ArrowLink } from "@/shared/ui/arrow-link";
import { Section } from "@/shared/ui/section";

import { ProjectTile } from "./project-tile";

export const Highlights = ({ id, content }: SectionProps<"highlights">): ReactElement => {
  const { t } = useTranslation("home");
  const names = content.projects.map((project) => project.name);
  const tools = [...new Set(content.projects.flatMap((project) => project.stack))];
  return (
    <>
      <Section id={id} heading={content.heading} intro={content.intro}>
        <p className="prose-width mt-1 text-ink-soft">{t("work.drawings")}</p>
        <div className="flight relative mt-12">
          <div
            aria-hidden="true"
            className="sticky top-[44svh] -mx-[50vw] flex h-20 items-center overflow-hidden bg-panel font-display text-5xl font-bold whitespace-nowrap text-on-panel uppercase md:h-28 md:text-7xl"
          >
            <span className="flight-names">{names.join(" / ")}</span>
          </div>
          <ul className="relative -mt-20 md:-mt-28">
            {content.projects.map((project) => (
              <ProjectTile key={project.slug} project={project} />
            ))}
          </ul>
        </div>
        <ArrowLink href="/work" className="mt-6">
          {t("work.all")}
        </ArrowLink>
      </Section>
      <ArcBand words={tools} />
    </>
  );
};
