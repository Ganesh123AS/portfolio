import type { Locale } from "@/core/locale";

import { useLanguage } from "./language-context";

export function useLocale(): Locale {
  return useLanguage().locale;
}
