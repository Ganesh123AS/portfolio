import { useLocation } from "react-router";

import { type Locale, localeFromPathname } from "@/core/locale";

/** The address decides the language, so a shared link opens in the right one. */
export function useLocale(): Locale {
  return localeFromPathname(useLocation().pathname);
}
