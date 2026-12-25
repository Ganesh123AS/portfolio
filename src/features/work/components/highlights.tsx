import { ArrowRight, ExternalLink } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { ProjectSummary, SectionProps } from "@/core/content/types";
import { LocalLink } from "@/i18n/local-link";
import { Button } from "@/shared/ui/button";
import { Section } from "@/shared/ui/section";

import { LeadProject } from "./lead-project";

interface HighlightNameProps {
  readonly project: ProjectSummary;
}

const linkStyle =
  "inline-flex min-h-11 items-center gap-2 text-engrave underline underline-offset-4 md:min-h-0";

function HighlightName({ project }: HighlightNameProps): ReactElement {
  const site = project.links.find((link) => link.kind === "site");
  if (project.tier === "case-study") {
    return (
      <LocalLink to={`/work/${project.slug}`} className={linkStyle}>
        {project.name}
      </LocalLink>
    );
  }
  if (site !== undefined) {
    return (
      <a href={site.href} className={linkStyle}>
        {project.name}
        <ExternalLink aria-hidden="true" className="size-4" />
      </a>
    );
  }
  return <>{project.name}</>;
}

export function Highlights({ id, content }: SectionProps<"highlights">): ReactElement {
  const { t } = useTranslation("home");
  const [lead, ...others] = content.projects;

  return (
    <Section id={id} heading={content.heading} intro={content.intro}>
      <div className="mt-10">
        {lead !== undefined && <LeadProject project={lead} />}
        <ul className="mt-6 mb-8 border-b">
          {others.map((project) => (
            <li
              key={project.slug}
              className="grid gap-x-10 gap-y-1 border-t py-4 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
            >
              <h3 className="text-xl font-bold">
                <HighlightName project={project} />
              </h3>
              <p className="text-ink-soft">{project.summary}</p>
            </li>
          ))}
        </ul>
        <Button asChild variant="outline" size="lg">
          <LocalLink to="/work">
            {t("work.all")}
            <ArrowRight aria-hidden="true" />
          </LocalLink>
        </Button>
      </div>
    </Section>
  );
}
