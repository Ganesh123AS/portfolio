import type { TranslationOf } from "@/core/translation";

import type { messages as english } from "./en/messages";

export type EnglishMessages = typeof english;
export type Namespace = keyof EnglishMessages;

export type Messages = TranslationOf<EnglishMessages>;
