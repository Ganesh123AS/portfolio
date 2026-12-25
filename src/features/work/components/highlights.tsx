import { ArrowRight } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { SectionProps } from "@/core/content/types";
import { LocalLink } from "@/i18n/local-link";
import { Button } from "@/shared/ui/button";
import { Section } from "@/shared/ui/section";

import { ProjectTile } from "./project-tile";

const wide = "lg:col-span-7";
const narrow = "lg:col-span-5";
const widths = [wide, narrow, narrow, wide] as const;

export function Highlights({ id, content }: SectionProps<"highlights">): ReactElement {
  const { t } = useTranslation("home");
  return (
    <Section id={id} heading={content.heading} intro={content.intro}>
      <p className="prose-width mt-1 text-ink-soft">{t("work.drawings")}</p>
      <ul className="mt-10 mb-10 grid gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-5">
        {content.projects.map((project, index) => (
          <ProjectTile
            key={project.slug}
            project={project}
            className={widths[index % widths.length]}
          />
        ))}
      </ul>
      <Button asChild variant="main" size="lg">
        <LocalLink to="/work">
          {t("work.all")}
          <ArrowRight aria-hidden="true" />
        </LocalLink>
      </Button>
    </Section>
  );
}
