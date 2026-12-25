import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { pageNames } from "@/core/content/pages";
import { LocalLink } from "@/i18n/local-link";
import { LocalNavLink } from "@/i18n/local-nav-link";

import { LanguageSwitch } from "./language-switch";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { name: "home", to: "/" },
  ...pageNames.map((name) => ({ name, to: `/${name}` }) as const),
] as const;

export function SiteHeader(): ReactElement {
  const { t } = useTranslation();
  return (
    <header className="border-b border-line">
      <div className="page flex flex-wrap items-center justify-between gap-x-6 py-2">
        <LocalLink
          to="/"
          className="flex min-h-11 items-center font-display text-lg font-bold [font-stretch:110%]"
        >
          {t("siteName")}
        </LocalLink>
        <nav
          aria-label={t("nav.label")}
          className="max-md:order-last max-md:-mx-1 max-md:w-full md:ml-auto"
        >
          <ul className="flex flex-wrap">
            {links.map(({ name, to }) => (
              <li key={name}>
                <LocalNavLink
                  to={to}
                  end={to === "/"}
                  prefetch="intent"
                  className="flex min-h-11 items-center border-b-2 border-transparent px-1 text-sm font-medium text-ink-soft hover:text-engrave aria-[current=page]:border-engrave aria-[current=page]:text-ink sm:px-3 sm:text-base"
                >
                  {t(`nav.${name}`)}
                </LocalNavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center">
          <LanguageSwitch />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
