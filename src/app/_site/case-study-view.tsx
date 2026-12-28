"use client";

import type { ReactElement } from "react";

import type { CaseStudyProject, CaseStudySummary } from "@/core/content/types";
import type { InEveryLocale } from "@/core/locale";
import { CaseStudyPage } from "@/features/work";
import { useLocale } from "@/i18n/use-locale";

import { toPageTitle } from "./page-title";
import { usePageTitle } from "./use-page-title";

export interface CaseStudyContent {
  readonly project: CaseStudyProject;
  readonly next: CaseStudySummary;
}

export interface CaseStudyViewProps {
  readonly content: InEveryLocale<CaseStudyContent>;
}

export const CaseStudyView = ({ content }: CaseStudyViewProps): ReactElement => {
  const { project, next } = content[useLocale()];
  usePageTitle(toPageTitle(project.name, project.search));
  return <CaseStudyPage project={project} next={next} />;
};
