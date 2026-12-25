import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router";

import { type Locale, localeNames, locales, localizePath } from "@/core/locale";
import { useLocale } from "@/i18n/use-locale";
import { cn } from "@/shared/lib/cn";
import { type FlagProps, NepalFlag, UnitedKingdomFlag } from "@/shared/ui/flags";

const flags: Readonly<Record<Locale, (props: FlagProps) => ReactElement>> = {
  en: UnitedKingdomFlag,
  ne: NepalFlag,
};

/**
 * Links, not a menu: both languages are one press away, and each has its own
 * address that can be shared, bookmarked and indexed.
 */
export function LanguageSwitch(): ReactElement {
  const { t } = useTranslation();
  const { pathname, hash } = useLocation();
  const current = useLocale();

  return (
    <nav aria-label={t("language.label")}>
      <ul className="flex">
        {locales.map((locale) => {
          const Flag = flags[locale];
          return (
            <li key={locale}>
              <Link
                to={{ pathname: localizePath(pathname, locale), hash }}
                lang={locale}
                hrefLang={locale}
                aria-current={locale === current ? "true" : undefined}
                preventScrollReset
                className={cn(
                  "flex min-h-11 items-center gap-2 border-b-2 border-transparent px-2.5 text-sm",
                  "font-semibold text-ink-soft hover:text-ink",
                  "aria-[current=true]:border-engrave aria-[current=true]:text-ink",
                )}
              >
                <Flag className="h-5 w-6 shrink-0" />
                {/* A system font, so an English page never downloads Devanagari for one word. */}
                <span className={cn("font-system", "max-sm:sr-only")}>{localeNames[locale]}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
