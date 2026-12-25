import { defaultLocale, isLocale, type Locale, locales } from "@/core/locale";

export const languageStorageKey = "language";
const longestWait = 2000;

export const languageScript = `try{var l=localStorage.getItem(${JSON.stringify(languageStorageKey)});if(${JSON.stringify(locales)}.indexOf(l)>-1&&l!==${JSON.stringify(defaultLocale)}){var r=document.documentElement;r.lang=l;r.dataset.translating="";setTimeout(function(){delete r.dataset.translating},${String(longestWait)})}}catch(e){}`;

export function readLanguage(): Locale {
  const { lang } = document.documentElement;
  return isLocale(lang) ? lang : defaultLocale;
}

export function readLanguageAtBuild(): Locale {
  return defaultLocale;
}

export function subscribeToLanguage(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["lang"] });
  return () => {
    observer.disconnect();
  };
}

function rememberLanguage(locale: Locale): boolean {
  try {
    localStorage.setItem(languageStorageKey, locale);
    return true;
  } catch {
    return false;
  }
}

export function chooseLanguage(locale: Locale): void {
  document.documentElement.lang = locale;
  rememberLanguage(locale);
}

export function showTranslatedPage(): void {
  delete document.documentElement.dataset["translating"];
}
