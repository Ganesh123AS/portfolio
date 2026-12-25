import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router";

import { type Locale, localeNames, localizePath, nextLocale } from "@/core/locale";
import { useLocale } from "@/i18n/use-locale";
import { Button } from "@/shared/ui/button";
import { type FlagProps, NepalFlag, UnitedKingdomFlag } from "@/shared/ui/flags";

const flags: Readonly<Record<Locale, (props: FlagProps) => ReactElement>> = {
  en: UnitedKingdomFlag,
  ne: NepalFlag,
};

export function LanguageSwitch(): ReactElement {
  const { t } = useTranslation();
  const { pathname, hash } = useLocation();
  const current = useLocale();
  const next = nextLocale(current);
  const Flag = flags[current];

  return (
    <Button asChild variant="ghost" className="px-2 lg:px-3">
      <Link
        to={{ pathname: localizePath(pathname, next), hash }}
        hrefLang={next}
        preventScrollReset
      >
        <Flag className="size-6" />
        <span className="font-system">{localeNames[current]}</span>
        <span className="sr-only">{t("language.switch")}</span>
      </Link>
    </Button>
  );
}
