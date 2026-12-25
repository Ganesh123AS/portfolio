import type { ShouldRevalidateFunctionArgs } from "react-router";

import { localeFromPathname } from "@/core/locale";

export function reloadOnLanguageChange({
  currentUrl,
  nextUrl,
}: ShouldRevalidateFunctionArgs): boolean {
  return localeFromPathname(currentUrl.pathname) !== localeFromPathname(nextUrl.pathname);
}
