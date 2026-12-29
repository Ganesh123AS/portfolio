"use client";

import type { ReactElement } from "react";

import type { SitePage } from "@/core/content/types";
import type { InEveryLocale } from "@/core/locale";
import { useLocale } from "@/i18n/use-locale";
import { PageIntro } from "@/shared/ui/page-intro";

import { toPageTitle } from "./page-title";
import { createPageSection } from "./page-sections";
import { usePageTitle } from "./use-page-title";

export interface SitePageViewProps {
  readonly page: InEveryLocale<SitePage>;
}

export const SitePageView = ({ page }: SitePageViewProps): ReactElement => {
  const { name, heading, intro, search, sections } = page[useLocale()];
  usePageTitle(toPageTitle(heading, search));
  return (
    <>
      <PageIntro seed={name} heading={heading} intro={intro} />
      {sections.map((section) => createPageSection(section))}
    </>
  );
};
