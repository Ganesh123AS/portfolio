import { createContext, use } from "react";

import type { Locale } from "@/core/locale";

export interface LanguageContextValue {
  readonly locale: Locale;
  readonly setLocale: (locale: Locale) => void;
}

export const LanguageContext = createContext<LanguageContextValue | null>(null);

export function useLanguage(): LanguageContextValue {
  const value = use(LanguageContext);
  if (value === null) throw new Error("useLanguage must be used inside <LanguageProvider>");
  return value;
}
