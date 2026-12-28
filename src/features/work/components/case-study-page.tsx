import Link from "next/link";
import { ArrowLeft, ArrowRight, ExternalLink, FlaskConical, Lock } from "lucide-react";
import type { ReactElement, ReactNode } from "react";
import { useTranslation } from "react-i18next";

import type { CaseStudyProject, CaseStudySummary } from "@/core/content/types";
import { isDemoId } from "@/core/lab/demos";
import { Button } from "@/shared/ui/button";
import { TagList } from "@/shared/ui/tag-list";

import { ArchitectureDiagram } from "./architecture-diagram";
import { CaseStudyPart, Paragraphs } from "./case-study-part";
import { DecisionOptions } from "./decision-options";
import { ProjectDrawing } from "./project-drawing";
import { ProjectStatus } from "./project-status";

interface FactProps {
  readonly label: string;
  readonly children: ReactNode;
}

const Fact = ({ label, children }: FactProps): ReactElement => {
  return (
    <div className="border-r border-b border-dashed border-ink-soft p-5">
      <dt className="text-ink-soft">{label}</dt>
      <dd className="mt-1 font-semibold">{children}</dd>
    </div>
  );
};

export interface CaseStudyPageProps {
  readonly project: CaseStudyProject;
  readonly next: CaseStudySummary;
}

export const CaseStudyPage = ({ project, next }: CaseStudyPageProps): ReactElement => {
  const { t } = useTranslation(["caseStudy", "common", "home"]);
  const { caseStudy } = project;
  const { hardestPart, howItWorks, whatIDid, whatIWouldChange } = caseStudy;
  const demo = isDemoId(project.demo) ? project.demo : undefined;
  const role = [project.role, project.organisation].filter(Boolean).join(", ");

  return (
    <article>
      <header className="group">
        <div className="page pt-6 pb-14">
          <Button asChild variant="link" className="-ml-3 px-3">
            <Link href="/work">
              <ArrowLeft aria-hidden="true" />
              {t("back")}
            </Link>
          </Button>
          <div className="mt-6 grid items-center gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div>
              <h1 className="hero-title enter">{project.name}</h1>
              <p className="mt-6 max-w-[52ch] text-xl">{project.summary}</p>
            </div>
            <ProjectDrawing slug={project.slug} />
          </div>
          <dl className="mt-12 grid border-t border-l border-dashed border-ink-soft md:grid-cols-3">
            <Fact label={t("role")}>{role}</Fact>
            {project.dates !== undefined && <Fact label={t("dates")}>{project.dates}</Fact>}
            <Fact label={t("status")}>
              <ProjectStatus status={project.status} />
            </Fact>
            <div className="border-r border-b border-dashed border-ink-soft p-5 md:col-span-3">
              <dt className="text-ink-soft">{t("stack")}</dt>
              <dd className="mt-2">
                <TagList tags={project.stack} />
              </dd>
            </div>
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
          {demo !== undefined && (
            <Button asChild variant="link" className="-ml-3 px-3">
              <Link href={`/lab/${demo}`}>
                <FlaskConical aria-hidden="true" />
                {t("home:work.tryDemo")}
                <span className="sr-only">: {project.name}</span>
              </Link>
            </Button>
          )}
        </CaseStudyPart>
        <nav aria-label={t("next")} className="border-t pt-8">
          <p className="text-ink-soft">{t("next")}</p>
          <Link
            href={`/work/${next.slug}`}
            className="mt-1 inline-flex min-h-11 items-center gap-3 font-display text-2xl font-bold hover:text-engrave md:text-4xl"
          >
            {next.name}
            <ArrowRight aria-hidden="true" className="size-6 shrink-0" />
          </Link>
        </nav>
      </div>
    </article>
  );
};
