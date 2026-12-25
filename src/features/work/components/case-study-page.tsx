import { ArrowLeft, ArrowRight, ExternalLink, Lock } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { CaseStudyProject, CaseStudySummary } from "@/core/content/types";
import { LocalLink } from "@/i18n/local-link";
import { Guilloche } from "@/shared/guilloche";
import { Button } from "@/shared/ui/button";

import { ArchitectureDiagram } from "./architecture-diagram";
import { CaseStudyPart, Paragraphs } from "./case-study-part";
import { DecisionOptions } from "./decision-options";
import { ProjectStatus } from "./project-status";

interface FactProps {
  readonly label: string;
  readonly value: string;
}

function Fact({ label, value }: FactProps): ReactElement {
  return (
    <div>
      <dt className="text-ink-soft">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}

export interface CaseStudyPageProps {
  readonly project: CaseStudyProject;
  readonly next: CaseStudySummary;
}

export function CaseStudyPage({ project, next }: CaseStudyPageProps): ReactElement {
  const { t } = useTranslation(["caseStudy", "common"]);
  const { caseStudy } = project;
  const { hardestPart, howItWorks, whatIDid, whatIWouldChange } = caseStudy;
  const role = [project.role, project.organisation].filter(Boolean).join(", ");

  return (
    <article>
      <header className="relative isolate overflow-hidden">
        <Guilloche
          key={project.slug}
          seed={project.slug}
          detail="large"
          isDrawn
          className="absolute -top-28 -right-52 -z-10 size-[34rem] opacity-40 md:-right-24 md:size-[44rem]"
        />
        <div className="page pt-6 pb-14">
          <Button asChild variant="link" className="-ml-3 px-3">
            <LocalLink to="/#work">
              <ArrowLeft aria-hidden="true" />
              {t("back")}
            </LocalLink>
          </Button>
          <h1 className="hero-title mt-6 max-w-[16ch]">{project.name}</h1>
          <p className="mt-6 max-w-[52ch] text-xl">{project.summary}</p>
          <div className="mt-6">
            <ProjectStatus status={project.status} />
          </div>
          <dl className="mt-8 flex max-w-2xl flex-wrap gap-x-12 gap-y-4">
            <Fact label={t("role")} value={role} />
            {project.dates !== undefined && <Fact label={t("dates")} value={project.dates} />}
            <Fact label={t("stack")} value={project.stack.join(", ")} />
          </dl>
        </div>
      </header>
      <div className="page pb-10">
        <CaseStudyPart title={t("problem")}>
          <Paragraphs items={caseStudy.problem} />
        </CaseStudyPart>
        {hardestPart !== undefined && (
          <CaseStudyPart title={t("hardestPart")}>
            <h3 className="text-2xl font-bold md:text-3xl">{hardestPart.title}</h3>
            {hardestPart.options !== undefined && <DecisionOptions options={hardestPart.options} />}
            <Paragraphs items={hardestPart.body} />
          </CaseStudyPart>
        )}
        {howItWorks !== undefined && (
          <CaseStudyPart title={t("howItWorks")}>
            <Paragraphs items={howItWorks.body} />
            {howItWorks.diagram !== undefined && (
              <ArchitectureDiagram diagram={howItWorks.diagram} />
            )}
          </CaseStudyPart>
        )}
        {whatIDid !== undefined && (
          <CaseStudyPart title={t("whatIDid")}>
            <Paragraphs items={whatIDid} />
          </CaseStudyPart>
        )}
        {whatIWouldChange !== undefined && (
          <CaseStudyPart title={t("whatIWouldChange")}>
            <Paragraphs items={whatIWouldChange} />
          </CaseStudyPart>
        )}
        <CaseStudyPart title={t("links")}>
          {project.links.length === 0 ? (
            <p className="flex items-center gap-2.5 text-lg">
              <Lock aria-hidden="true" className="size-5 shrink-0" />
              {t("private")}
            </p>
          ) : (
            <ul className="-ml-3 flex flex-wrap">
              {project.links.map((link) => (
                <li key={link.href}>
                  <Button asChild variant="link" className="px-3">
                    <a href={link.href}>
                      {t(`common:project.links.${link.kind}`)}
                      <ExternalLink aria-hidden="true" />
                    </a>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CaseStudyPart>
        <nav aria-label={t("next")} className="border-t pt-8">
          <p className="text-ink-soft">{t("next")}</p>
          <LocalLink
            to={`/work/${next.slug}`}
            className="mt-1 inline-flex min-h-11 items-center gap-3 font-display text-2xl font-bold hover:text-engrave md:text-4xl"
          >
            {next.name}
            <ArrowRight aria-hidden="true" className="size-6 shrink-0" />
          </LocalLink>
        </nav>
      </div>
    </article>
  );
}
