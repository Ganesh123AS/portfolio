import type { i18n as I18n } from "i18next";
import { type ReactElement, type ReactNode, useMemo } from "react";
import { I18nextProvider } from "react-i18next";

import type { Messages } from "@/content/messages";
import type { Locale } from "@/core/locale";

import { createI18n } from "./create-i18n";

export interface I18nProviderProps {
  readonly locale: Locale;
  readonly messages: Partial<Messages>;
  readonly children: ReactNode;
}

export const I18nProvider = ({ locale, messages, children }: I18nProviderProps): ReactElement => {
  const instance = useMemo<I18n>(() => createI18n(locale, messages), [locale, messages]);
  return <I18nextProvider i18n={instance}>{children}</I18nextProvider>;
};
