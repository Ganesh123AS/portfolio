"use client";

import type { ReactElement, ReactNode } from "react";
import { useTranslation } from "react-i18next";

import type { InEveryLocale } from "@/core/locale";
import { MainSiteNotice, SiteFooter, SiteHeader } from "@/features/shell";
import { I18nProvider } from "@/i18n/i18n-provider";
import { LanguageProvider } from "@/i18n/language-provider";
import type { LoadedMessages } from "@/i18n/load-messages";
import { useLocale } from "@/i18n/use-locale";
import { ThemeProvider } from "@/shared/theme";

export interface SiteShellProps {
  readonly messages: InEveryLocale<LoadedMessages>;
  readonly mainSite?: string | undefined;
  readonly children: ReactNode;
}

const SkipLink = (): ReactElement => {
  const { t } = useTranslation();
  return (
    <a
      href="#content"
      className="absolute top-2 left-2 z-10 -translate-y-20 bg-panel px-4 py-3 text-on-panel focus:translate-y-0"
    >
      {t("skipToContent")}
    </a>
  );
};

const TranslatedShell = ({ messages, mainSite, children }: SiteShellProps): ReactElement => {
  const locale = useLocale();
  return (
    <I18nProvider locale={locale} messages={messages[locale]}>
      <SkipLink />
      {mainSite !== undefined && <MainSiteNotice href={mainSite} />}
      <SiteHeader />
      <main id="content" tabIndex={-1} className="overflow-x-clip outline-none">
        {children}
      </main>
      <SiteFooter />
    </I18nProvider>
  );
};

export const SiteShell = (props: SiteShellProps): ReactElement => {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <TranslatedShell {...props} />
      </LanguageProvider>
    </ThemeProvider>
  );
};
