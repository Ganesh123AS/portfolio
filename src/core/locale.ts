export const locales = ["en", "ne"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export const localeNames: Readonly<Record<Locale, string>> = {
  en: "English",
  ne: "नेपाली",
};

export function nextLocale(current: Locale): Locale {
  return locales[(locales.indexOf(current) + 1) % locales.length] ?? defaultLocale;
}

export function localeFromPathname(pathname: string): Locale {
  return pathname === "/ne" || pathname.startsWith("/ne/") ? "ne" : defaultLocale;
}

function stripLocale(pathname: string): string {
  if (localeFromPathname(pathname) === defaultLocale) return pathname;
  return pathname.slice("/ne".length) || "/";
}

export function localizePath(pathname: string, locale: Locale): string {
  const path = stripLocale(pathname);
  if (locale === defaultLocale) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}
