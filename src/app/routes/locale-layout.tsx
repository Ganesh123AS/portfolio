import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";
import { Outlet } from "react-router";

import { type Locale, localeFromPathname } from "@/core/locale";
import { SiteHeader } from "@/features/shell";
import { I18nProvider } from "@/i18n/i18n-provider";
import { loadMessages } from "@/i18n/load-messages";

import type { Route } from "./+types/locale-layout";

interface LocaleLayoutData {
  readonly locale: Locale;
  readonly messages: ReturnType<typeof loadMessages>;
}

export function loader({ url }: Route.LoaderArgs): LocaleLayoutData {
  const locale = localeFromPathname(url.pathname);
  return { locale, messages: loadMessages(locale, ["common"]) };
}

function SkipLink(): ReactElement {
  const { t } = useTranslation();
  return (
    <a
      href="#content"
      className="absolute top-2 left-2 z-10 -translate-y-20 bg-engrave px-4 py-3 text-on-engrave focus:translate-y-0"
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
      <main id="content" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
    </I18nProvider>
  );
}
