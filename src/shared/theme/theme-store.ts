import { type ThemeName, themeNames } from "./colors";

export const themeStorageKey = "theme";
const darkQuery = "(prefers-color-scheme: dark)";

function isThemeName(value: unknown): value is ThemeName {
  return themeNames.some((name) => name === value);
}

export const themeScript = `try{var t=localStorage.getItem(${JSON.stringify(themeStorageKey)});if(${JSON.stringify(themeNames)}.indexOf(t)>-1)document.documentElement.dataset.theme=t}catch(e){}`;

export function readTheme(): ThemeName {
  const chosen = document.documentElement.dataset["theme"];
  if (isThemeName(chosen)) return chosen;
  return window.matchMedia(darkQuery).matches ? "dark" : "light";
}

export function readThemeAtBuild(): ThemeName {
  return "light";
}

export function subscribeToTheme(onChange: () => void): () => void {
  const system = window.matchMedia(darkQuery);
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  system.addEventListener("change", onChange);
  return () => {
    observer.disconnect();
    system.removeEventListener("change", onChange);
  };
}

function rememberTheme(theme: ThemeName): boolean {
  try {
    localStorage.setItem(themeStorageKey, theme);
    return true;
  } catch {
    return false;
  }
}

export function chooseTheme(theme: ThemeName): void {
  document.documentElement.dataset["theme"] = theme;
  rememberTheme(theme);
}
