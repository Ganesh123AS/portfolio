"use client";

import type { ReactElement } from "react";

import type { HomePage } from "@/core/content/types";
import type { InEveryLocale } from "@/core/locale";
import { CodeColumnsContext } from "@/features/hero";
import { useLocale } from "@/i18n/use-locale";

import { createHomeSection } from "./home-sections";
import { usePageTitle } from "./use-page-title";

export interface HomeViewProps {
  readonly page: InEveryLocale<HomePage>;
  readonly code: readonly string[];
}

export const HomeView = ({ page, code }: HomeViewProps): ReactElement => {
  const { title, sections } = page[useLocale()];
  usePageTitle(title);
  return (
    <CodeColumnsContext value={code}>
      {sections.map((section) => createHomeSection(section))}
    </CodeColumnsContext>
  );
};
