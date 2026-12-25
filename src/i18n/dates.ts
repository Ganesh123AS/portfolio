import type { CalendarDate } from "@/core/calendar/nepali-calendar";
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

export const nepaliMonths: Readonly<Record<Locale, readonly string[]>> = {
  en: [
    "Baishakh",
    "Jestha",
    "Ashadh",
    "Shrawan",
    "Bhadra",
    "Ashwin",
    "Kartik",
    "Mangsir",
    "Poush",
    "Magh",
    "Falgun",
    "Chaitra",
  ],
  ne: ["वैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज", "कात्तिक", "मंसिर", "पुस", "माघ", "फागुन", "चैत"],
};

interface WeekdayName {
  readonly long: string;
  readonly short: string;
}

export const weekdays: Readonly<Record<Locale, readonly WeekdayName[]>> = {
  en: [
    { long: "Sunday", short: "Sun" },
    { long: "Monday", short: "Mon" },
    { long: "Tuesday", short: "Tue" },
    { long: "Wednesday", short: "Wed" },
    { long: "Thursday", short: "Thu" },
    { long: "Friday", short: "Fri" },
    { long: "Saturday", short: "Sat" },
  ],
  ne: [
    { long: "आइतबार", short: "आइत" },
    { long: "सोमबार", short: "सोम" },
    { long: "मङ्गलबार", short: "मङ्गल" },
    { long: "बुधबार", short: "बुध" },
    { long: "बिहीबार", short: "बिही" },
    { long: "शुक्रबार", short: "शुक्र" },
    { long: "शनिबार", short: "शनि" },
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

function formatDate(date: CalendarDate, names: readonly string[], locale: Locale): string {
  const day = localizeDigits(date.day, locale);
  const year = localizeDigits(date.year, locale);
  return `${day} ${names[date.month - 1] ?? ""} ${year}`;
}

export function formatGregorianDate(date: CalendarDate, locale: Locale): string {
  return formatDate(date, months[locale], locale);
}

export function formatNepaliDate(date: CalendarDate, locale: Locale): string {
  return formatDate(date, nepaliMonths[locale], locale);
}
