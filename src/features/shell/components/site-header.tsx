import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { pageNames } from "@/core/content/pages";
import { LocalLink } from "@/i18n/local-link";
import { LocalNavLink } from "@/i18n/local-nav-link";

import { CommandButton } from "./command-button";
import { LanguageSwitch } from "./language-switch";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { name: "home", to: "/" },
  ...pageNames.map((name) => ({ name, to: `/${name}` }) as const),
] as const;

export function SiteHeader(): ReactElement {
  const { t } = useTranslation();
  return (
    <header className="border-b lg:sticky lg:top-3 lg:mt-3 lg:mb-3 lg:z-40 lg:border-0">
      <div className="page floating-bar flex flex-wrap items-center justify-between gap-x-1 lg:gap-x-6 py-2 lg:rounded-full lg:border">
        <LocalLink
          to="/"
          className="flex min-h-11 items-center font-display text-lg font-bold [font-stretch:110%]"
        >
          {t("siteName")}
        </LocalLink>
        <nav
          aria-label={t("nav.label")}
          className="max-lg:order-last max-lg:-mx-1 max-lg:w-full lg:ml-auto"
        >
          <ul className="flex flex-wrap">
            {links.map(({ name, to }) => (
              <li key={name}>
                <LocalNavLink
                  to={to}
                  end={to === "/"}
                  prefetch="intent"
                  className="flex min-h-11 items-center rounded-full px-1 text-sm font-medium text-ink-soft hover:text-engrave aria-[current=page]:text-ink aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8 sm:px-3 sm:text-base"
                >
                  {t(`nav.${name}`)}
                </LocalNavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center">
          <CommandButton />
          <LanguageSwitch />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
