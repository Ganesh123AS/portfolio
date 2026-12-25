import { createInstance, type i18n as I18n } from "i18next";
import { initReactI18next } from "react-i18next";

import type { Messages } from "@/content/messages";
import type { Locale } from "@/core/locale";

export function createI18n(locale: Locale, messages: Partial<Messages>): I18n {
  const instance = createInstance();
  void instance.use(initReactI18next).init({
    lng: locale,
    resources: { [locale]: messages },
    defaultNS: "common",
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
    initAsync: false,
  });
  return instance;
}
