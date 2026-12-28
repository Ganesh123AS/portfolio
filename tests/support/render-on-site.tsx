import { render, type RenderResult } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";

import { defaultLocale, inEveryLocale, type Locale } from "@/core/locale";
import { I18nProvider } from "@/i18n/i18n-provider";
import { LanguageProvider } from "@/i18n/language-provider";
import { loadMessages } from "@/i18n/load-messages";
import { useLocale } from "@/i18n/use-locale";
import { ThemeProvider } from "@/shared/theme";

import { goTo, navigationModule } from "./navigation";

const messages = inEveryLocale((locale) =>
  loadMessages(locale, ["common", "home", "caseStudy", "lab", "games"]),
);

const CurrentPath = (): ReactElement => {
  return <span data-testid="path">{navigationModule.usePathname()}</span>;
};

const Translated = ({ children }: { readonly children: ReactNode }): ReactElement => {
  const locale = useLocale();
  return (
    <I18nProvider locale={locale} messages={messages[locale]}>
      {children}
    </I18nProvider>
  );
};

export interface SiteOptions {
  readonly path?: string;
  readonly locale?: Locale;
}

export const renderOnSite = (
  component: ReactElement,
  { path = "/", locale = defaultLocale }: SiteOptions = {},
): RenderResult => {
  document.documentElement.lang = locale;
  goTo(path);
  return render(
    <ThemeProvider>
      <LanguageProvider>
        <Translated>
          {component}
          <CurrentPath />
        </Translated>
      </LanguageProvider>
    </ThemeProvider>,
  );
};
