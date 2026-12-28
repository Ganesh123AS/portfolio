import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { type Locale, localeNames, nextLocale } from "@/core/locale";
import { useLanguage } from "@/i18n/language-context";
import { Button } from "@/shared/ui/button";
import { type FlagProps, NepalFlag, UnitedKingdomFlag } from "@/shared/ui/flags";

const flags: Readonly<Record<Locale, (props: FlagProps) => ReactElement>> = {
  en: UnitedKingdomFlag,
  ne: NepalFlag,
};

export const LanguageSwitch = (): ReactElement => {
  const { t } = useTranslation();
  const { locale, setLocale } = useLanguage();
  const Flag = flags[locale];

  return (
    <Button
      variant="ghost"
      className="px-2 lg:px-3"
      onClick={() => {
        setLocale(nextLocale(locale));
      }}
    >
      <Flag className="size-6" />
      <span className="font-system max-sm:sr-only">{localeNames[locale]}</span>
      <span className="sr-only">{t("language.switch")}</span>
    </Button>
  );
};
