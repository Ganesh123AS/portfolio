import type { ReactElement } from "react";
import { data, type ShouldRevalidateFunctionArgs } from "react-router";

import { caseStudyReader } from "@/composition/content";
import type { CaseStudyProject, CaseStudySummary } from "@/core/content/types";
import { defaultLocale, type InEveryLocale, inEveryLocale } from "@/core/locale";
import { CaseStudyPage } from "@/features/work";
import { useLocale } from "@/i18n/use-locale";

import { buildMeta, hiddenPageMeta } from "../seo";
import { toPageTitle, usePageTitle } from "../use-page-title";
import type { Route } from "./+types/case-study";

interface CaseStudyContent {
  readonly project: CaseStudyProject;
  readonly next: CaseStudySummary;
}

interface CaseStudyData {
  readonly content: InEveryLocale<CaseStudyContent>;
}

export { RouteError as ErrorBoundary } from "@/features/shell";

export function loader({ params }: Route.LoaderArgs): CaseStudyData {
  return {
    content: inEveryLocale((locale) => {
      const project = caseStudyReader.getCaseStudy(locale, params.slug);
      const next = caseStudyReader.getNextCaseStudy(locale, params.slug);
      if (project === undefined || next === undefined) throw data(null, { status: 404 });
      return { project, next };
    }),
  };
}

export function shouldRevalidate({ currentUrl, nextUrl }: ShouldRevalidateFunctionArgs): boolean {
  return currentUrl.pathname !== nextUrl.pathname;
}

export function meta({ loaderData }: Route.MetaArgs): Route.MetaDescriptors {
  if (loaderData === undefined) return hiddenPageMeta;
  const { project } = loaderData.content[defaultLocale];
  return buildMeta({
    path: `/work/${project.slug}`,
    title: toPageTitle(project.name),
    description: project.summary,
    kind: "article",
  });
}

export default function CaseStudy({ loaderData }: Route.ComponentProps): ReactElement {
  const { project, next } = loaderData.content[useLocale()];
  usePageTitle(toPageTitle(project.name));
  return <CaseStudyPage project={project} next={next} />;
}
