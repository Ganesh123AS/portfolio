import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { LocalLink } from "@/i18n/local-link";

import { LanguageSwitch } from "./language-switch";
import { ThemeToggle } from "./theme-toggle";

const links = ["work", "experience", "skills", "contact"] as const;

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
          className="max-md:order-last max-md:-mx-2 max-md:w-full md:ml-auto"
        >
          <ul className="flex flex-wrap">
            {links.map((link) => (
              <li key={link}>
                <LocalLink
                  to={`/#${link}`}
                  className="flex min-h-11 items-center px-2 font-medium text-ink-soft hover:text-engrave sm:px-3"
                >
                  {t(`nav.${link}`)}
                </LocalLink>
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
