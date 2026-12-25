import type { Locale } from "@/core/locale";

const formats: Readonly<Record<Locale, Intl.NumberFormat>> = {
  en: new Intl.NumberFormat("en-IN"),
  ne: new Intl.NumberFormat("ne-NP"),
};

export function formatNumber(value: number, locale: Locale): string {
  return formats[locale].format(value);
}
