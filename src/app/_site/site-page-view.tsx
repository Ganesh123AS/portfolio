"use client";

import type { ReactElement } from "react";

import { contactSender } from "@/composition/contact";
import type { SitePage } from "@/core/content/types";
import type { InEveryLocale } from "@/core/locale";
import { ContactSenderContext } from "@/features/contact";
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
    <ContactSenderContext value={contactSender}>
      <PageIntro seed={name} heading={heading} intro={intro} />
      {sections.map((section) => createPageSection(section))}
    </ContactSenderContext>
  );
};
