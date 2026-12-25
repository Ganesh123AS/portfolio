export const locales = ["en", "ne"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

/** Each language is named in its own words, whichever page you are on. */
export const localeNames: Readonly<Record<Locale, string>> = {
  en: "English",
  ne: "नेपाली",
};

/** English lives at `/work/x`, Nepali at `/ne/work/x`. */
export function localeFromPathname(pathname: string): Locale {
  return pathname === "/ne" || pathname.startsWith("/ne/") ? "ne" : defaultLocale;
}

function stripLocale(pathname: string): string {
  if (localeFromPathname(pathname) === defaultLocale) return pathname;
  return pathname.slice("/ne".length) || "/";
}

/** The same page in another language. Accepts a path with or without a prefix. */
export function localizePath(pathname: string, locale: Locale): string {
  const path = stripLocale(pathname);
  if (locale === defaultLocale) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}
