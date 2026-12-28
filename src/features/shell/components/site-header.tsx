import Link from "next/link";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { navItems } from "../nav-items";
import { CommandButton } from "./command-button";
import { LanguageSwitch } from "./language-switch";
import { MenuButton } from "./menu-button";
import { NavLink } from "./nav-link";
import { ThemeToggle } from "./theme-toggle";

export const SiteHeader = (): ReactElement => {
  const { t } = useTranslation();
  return (
    <header className="border-b lg:sticky lg:top-3 lg:mt-3 lg:mb-3 lg:z-40 lg:border-0">
      <div className="page floating-bar flex items-center justify-between gap-x-1 lg:gap-x-6 py-2 lg:rounded-full lg:border">
        <Link
          href="/"
          className="flex min-h-11 items-center font-display text-lg whitespace-nowrap font-bold [font-stretch:110%]"
        >
          {t("siteName")}
        </Link>
        <nav aria-label={t("nav.label")} className="ml-auto max-lg:hidden">
          <ul className="flex flex-wrap">
            {navItems.map(({ name, to }) => (
              <li key={name}>
                <NavLink
                  href={to}
                  className="flex min-h-11 items-center rounded-full px-3 font-medium text-ink-soft hover:text-engrave aria-[current=page]:text-ink aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8"
                >
                  {t(`nav.${name}`)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center">
          <CommandButton />
          <LanguageSwitch />
          <ThemeToggle />
          <MenuButton />
        </div>
      </div>
    </header>
  );
};
