import { render, type RenderResult } from "@testing-library/react";
import type { ReactElement } from "react";
import { MemoryRouter, useLocation } from "react-router";

import { localeFromPathname } from "@/core/locale";
import { I18nProvider } from "@/i18n/i18n-provider";
import { loadMessages } from "@/i18n/load-messages";
import { ThemeProvider } from "@/shared/theme";

function CurrentPath(): ReactElement {
  return <output data-testid="path">{useLocation().pathname}</output>;
}

export function renderOnSite(component: ReactElement, path = "/"): RenderResult {
  const locale = localeFromPathname(path);
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ThemeProvider>
        <I18nProvider
          locale={locale}
          messages={loadMessages(locale, ["common", "home", "caseStudy"])}
        >
          {component}
          <CurrentPath />
        </I18nProvider>
      </ThemeProvider>
    </MemoryRouter>,
  );
}
