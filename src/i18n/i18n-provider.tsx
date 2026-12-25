import { createInstance, type i18n as I18n } from "i18next";
import { type ReactElement, type ReactNode, useMemo } from "react";
import { I18nextProvider, initReactI18next } from "react-i18next";

import type { Locale } from "@/core/locale";

import type { Messages } from "@/content/messages";

/**
 * A fresh instance per language instead of the i18next singleton: pages in both
 * languages are built in one process, and a shared instance would mix them.
 */
export function createI18n(locale: Locale, messages: Partial<Messages>): I18n {
  const instance = createInstance();
  void instance.use(initReactI18next).init({
    lng: locale,
    resources: { [locale]: messages },
    defaultNS: "common",
    interpolation: { escapeValue: false }, // React already escapes.
    react: { useSuspense: false },
    initAsync: false, // The text is already here, so be ready for the first render.
  });
  return instance;
}

export interface I18nProviderProps {
  readonly locale: Locale;
  readonly messages: Partial<Messages>;
  readonly children: ReactNode;
}

export function I18nProvider({ locale, messages, children }: I18nProviderProps): ReactElement {
  const instance = useMemo<I18n>(() => createI18n(locale, messages), [locale, messages]);
  return <I18nextProvider i18n={instance}>{children}</I18nextProvider>;
}
