import { ArrowRight, ExternalLink, FlaskConical } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { ProjectSummary } from "@/core/content/types";
import { isDemoId } from "@/core/lab/demos";
import { LocalLink } from "@/i18n/local-link";
import { Button } from "@/shared/ui/button";

export interface ProjectLinksProps {
  readonly project: ProjectSummary;
}

export function ProjectLinks({ project }: ProjectLinksProps): ReactElement | null {
  const { t } = useTranslation(["home", "common"]);
  const isCaseStudy = project.tier === "case-study";
  const demo = isDemoId(project.demo) ? project.demo : undefined;
  if (!isCaseStudy && demo === undefined && project.links.length === 0) return null;

  return (
    <div className="-ml-3 flex flex-wrap gap-x-1">
      {isCaseStudy && (
        <Button asChild variant="link" className="px-3">
          <LocalLink to={`/work/${project.slug}`}>
            {t("work.readCase")}
            <span className="sr-only">: {project.name}</span>
            <ArrowRight aria-hidden="true" />
          </LocalLink>
        </Button>
      )}
      {demo !== undefined && (
        <Button asChild variant="link" className="px-3">
          <LocalLink to={`/lab/${demo}`}>
            <FlaskConical aria-hidden="true" />
            {t("work.tryDemo")}
            <span className="sr-only">: {project.name}</span>
          </LocalLink>
        </Button>
      )}
      {project.links.map((link) => (
        <Button key={link.href} asChild variant="link" className="px-3">
          <a href={link.href}>
            {t(`common:project.links.${link.kind}`)}
            <span className="sr-only">: {project.name}</span>
            <ExternalLink aria-hidden="true" />
          </a>
        </Button>
      ))}
    </div>
  );
}
