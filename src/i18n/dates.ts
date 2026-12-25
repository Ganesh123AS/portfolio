import type { Locale } from "@/core/locale";

const months: Readonly<Record<Locale, readonly string[]>> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  ne: [
    "जनवरी",
    "फेब्रुअरी",
    "मार्च",
    "अप्रिल",
    "मे",
    "जुन",
    "जुलाई",
    "अगस्ट",
    "सेप्टेम्बर",
    "अक्टोबर",
    "नोभेम्बर",
    "डिसेम्बर",
  ],
};

const nepaliZero = 0x0966;

export function localizeDigits(text: string | number, locale: Locale): string {
  if (locale === "en") return String(text);
  return String(text).replace(/\d/g, (digit) => String.fromCodePoint(nepaliZero + Number(digit)));
}

export function formatYearMonth(value: string, locale: Locale): string {
  const [year = "", month = ""] = value.split("-");
  return `${months[locale][Number(month) - 1] ?? month} ${localizeDigits(year, locale)}`;
}
