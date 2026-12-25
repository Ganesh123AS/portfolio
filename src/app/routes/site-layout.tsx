import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";
import { Outlet } from "react-router";

import { type InEveryLocale, inEveryLocale } from "@/core/locale";
import { SiteFooter, SiteHeader } from "@/features/shell";
import { I18nProvider } from "@/i18n/i18n-provider";
import { loadMessages } from "@/i18n/load-messages";
import { useLocale } from "@/i18n/use-locale";

import type { Route } from "./+types/site-layout";

export { neverReload as shouldRevalidate } from "../never-reload";

interface SiteLayoutData {
  readonly messages: InEveryLocale<ReturnType<typeof loadMessages>>;
}

export function loader(): SiteLayoutData {
  return {
    messages: inEveryLocale((locale) => loadMessages(locale, ["common", "home", "caseStudy"])),
  };
}

function SkipLink(): ReactElement {
  const { t } = useTranslation();
  return (
    <a
      href="#content"
      className="absolute top-2 left-2 z-10 -translate-y-20 bg-panel px-4 py-3 text-on-panel focus:translate-y-0"
    >
      {t("skipToContent")}
    </a>
  );
}

export default function SiteLayout({ loaderData }: Route.ComponentProps): ReactElement {
  const locale = useLocale();
  return (
    <I18nProvider locale={locale} messages={loaderData.messages[locale]}>
      <SkipLink />
      <SiteHeader />
      <main id="content" tabIndex={-1} className="overflow-x-clip outline-none">
        <Outlet />
      </main>
      <SiteFooter />
    </I18nProvider>
  );
}
