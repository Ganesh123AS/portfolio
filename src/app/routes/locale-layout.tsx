import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";
import { Outlet } from "react-router";

import { type Locale, localeFromPathname } from "@/core/locale";
import { SiteFooter, SiteHeader } from "@/features/shell";
import { I18nProvider } from "@/i18n/i18n-provider";
import { loadMessages } from "@/i18n/load-messages";

import type { Route } from "./+types/locale-layout";

export { reloadOnLanguageChange as shouldRevalidate } from "../reload-on-language-change";

interface LocaleLayoutData {
  readonly locale: Locale;
  readonly messages: ReturnType<typeof loadMessages>;
}

export function loader({ url }: Route.LoaderArgs): LocaleLayoutData {
  const locale = localeFromPathname(url.pathname);
  return { locale, messages: loadMessages(locale, ["common", "home", "caseStudy"]) };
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

export default function LocaleLayout({ loaderData }: Route.ComponentProps): ReactElement {
  return (
    <I18nProvider locale={loaderData.locale} messages={loaderData.messages}>
      <SkipLink />
      <SiteHeader />
      <main id="content" tabIndex={-1} className="overflow-x-clip outline-none">
        <Outlet />
      </main>
      <SiteFooter />
    </I18nProvider>
  );
}
