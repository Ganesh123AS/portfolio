import { messages as en } from "@/content/en/messages";
import { messages as ne } from "@/content/ne/messages";
import type { Locale } from "@/core/locale";

import type { Messages, Namespace } from "@/content/messages";

const messagesByLocale: Readonly<Record<Locale, Messages>> = { en, ne };

export function loadMessages(locale: Locale, namespaces: readonly Namespace[]): Partial<Messages> {
  const all = messagesByLocale[locale];
  return Object.fromEntries(namespaces.map((namespace) => [namespace, all[namespace]]));
}
