import { type ReactElement, type ReactNode, useEffect, useMemo, useSyncExternalStore } from "react";

import type { Locale } from "@/core/locale";

import { LanguageContext, type LanguageContextValue } from "./language-context";
import {
  chooseLanguage,
  readLanguage,
  readLanguageAtBuild,
  showTranslatedPage,
  subscribeToLanguage,
} from "./language-store";

export interface LanguageProviderProps {
  readonly children: ReactNode;
}

export const LanguageProvider = ({ children }: LanguageProviderProps): ReactElement => {
  const locale = useSyncExternalStore<Locale>(
    subscribeToLanguage,
    readLanguage,
    readLanguageAtBuild,
  );
  const value = useMemo<LanguageContextValue>(
    () => ({ locale, setLocale: chooseLanguage }),
    [locale],
  );

  useEffect(() => {
    if (locale === readLanguage()) showTranslatedPage();
  }, [locale]);

  return <LanguageContext value={value}>{children}</LanguageContext>;
};
