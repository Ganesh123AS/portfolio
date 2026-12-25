import { useLocation } from "react-router";

import { type Locale, localeFromPathname } from "@/core/locale";

export function useLocale(): Locale {
  return localeFromPathname(useLocation().pathname);
}
