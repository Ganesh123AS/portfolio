export const locales = ["en", "ne"] as const;
export type Locale = (typeof locales)[number];
export type InEveryLocale<T> = Readonly<Record<Locale, T>>;

export const defaultLocale: Locale = "en";

export const localeNames: InEveryLocale<string> = {
  en: "English",
  ne: "नेपाली",
};

export function isLocale(value: unknown): value is Locale {
  return locales.some((locale) => locale === value);
}

export function nextLocale(current: Locale): Locale {
  return locales[(locales.indexOf(current) + 1) % locales.length] ?? defaultLocale;
}

export function inEveryLocale<T>(build: (locale: Locale) => T): InEveryLocale<T> {
  return { en: build("en"), ne: build("ne") };
}
