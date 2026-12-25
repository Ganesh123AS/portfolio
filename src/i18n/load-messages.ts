import { messages as en } from "@/content/en/messages";
import type { Messages, Namespace } from "@/content/messages";
import { messages as ne } from "@/content/ne/messages";
import type { Locale } from "@/core/locale";

const messagesByLocale: Readonly<Record<Locale, Messages>> = { en, ne };

export type LoadedMessages = Partial<Messages>;

export function loadMessages(locale: Locale, namespaces: readonly Namespace[]): LoadedMessages {
  const all = messagesByLocale[locale];
  return Object.fromEntries(namespaces.map((namespace) => [namespace, all[namespace]]));
}
