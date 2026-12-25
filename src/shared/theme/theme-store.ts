import { defaultTheme, type ThemeName, themeNames } from "./colors";

export const themeStorageKey = "theme";

function isThemeName(value: unknown): value is ThemeName {
  return themeNames.some((name) => name === value);
}

export const themeScript = `try{var t=localStorage.getItem(${JSON.stringify(themeStorageKey)});if(${JSON.stringify(themeNames)}.indexOf(t)>-1)document.documentElement.dataset.theme=t}catch(e){}`;

export function readTheme(): ThemeName {
  const chosen = document.documentElement.dataset["theme"];
  return isThemeName(chosen) ? chosen : defaultTheme;
}

export function readThemeAtBuild(): ThemeName {
  return defaultTheme;
}

export function subscribeToTheme(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => {
    observer.disconnect();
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
