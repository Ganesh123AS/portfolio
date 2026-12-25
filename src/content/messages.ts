import type { TranslationOf } from "@/core/translation";

import type { messages as english } from "./en/messages";

export type EnglishMessages = typeof english;
export type Namespace = keyof EnglishMessages;

/** Every language has to supply this. A missing or extra key does not compile. */
export type Messages = TranslationOf<EnglishMessages>;
