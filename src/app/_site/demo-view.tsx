"use client";

import type { ReactElement } from "react";

import type { Demo } from "@/core/content/types";
import type { InEveryLocale } from "@/core/locale";
import { DemoPage } from "@/features/lab";
import { I18nProvider } from "@/i18n/i18n-provider";
import type { LoadedMessages } from "@/i18n/load-messages";
import { useLocale } from "@/i18n/use-locale";

import { createDemo } from "./demos";
import { toPageTitle } from "./page-title";
import { usePageTitle } from "./use-page-title";

export interface DemoContent {
  readonly demo: Demo;
  readonly messages: LoadedMessages;
}

export interface DemoViewProps {
  readonly content: InEveryLocale<DemoContent>;
}

export const DemoView = ({ content }: DemoViewProps): ReactElement => {
  const locale = useLocale();
  const { demo, messages } = content[locale];
  usePageTitle(toPageTitle(demo.name, demo.search));
  return (
    <I18nProvider locale={locale} messages={messages}>
      <DemoPage key={`${locale}-${demo.slug}`} demo={demo}>
        {createDemo(demo.slug)}
      </DemoPage>
    </I18nProvider>
  );
};
