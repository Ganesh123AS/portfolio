import type { ReactElement } from "react";
import { data, type ShouldRevalidateFunctionArgs } from "react-router";

import { caseStudyReader } from "@/composition/content";
import type { CaseStudyProject, CaseStudySummary } from "@/core/content/types";
import { type Locale, localeFromPathname } from "@/core/locale";
import { CaseStudyPage } from "@/features/work";

import { buildMeta, hiddenPageMeta } from "../seo";
import type { Route } from "./+types/case-study";

interface CaseStudyData {
  readonly locale: Locale;
  readonly project: CaseStudyProject;
  readonly next: CaseStudySummary;
}

export { RouteError as ErrorBoundary } from "@/features/shell";

export function loader({ url, params }: Route.LoaderArgs): CaseStudyData {
  const locale = localeFromPathname(url.pathname);
  const project = caseStudyReader.getCaseStudy(locale, params.slug);
  const next = caseStudyReader.getNextCaseStudy(locale, params.slug);
  if (project === undefined || next === undefined) throw data(null, { status: 404 });
  return { locale, project, next };
}

export function shouldRevalidate({ currentUrl, nextUrl }: ShouldRevalidateFunctionArgs): boolean {
  return currentUrl.pathname !== nextUrl.pathname;
}

export function meta({ loaderData }: Route.MetaArgs): Route.MetaDescriptors {
  if (loaderData === undefined) return hiddenPageMeta;
  const { locale, project } = loaderData;
  return buildMeta({
    locale,
    path: `/work/${project.slug}`,
    title: `${project.name} | Ganesh Bhatt`,
    description: project.summary,
    kind: "article",
  });
}

export default function CaseStudy({ loaderData }: Route.ComponentProps): ReactElement {
  return <CaseStudyPage project={loaderData.project} next={loaderData.next} />;
}
