import { type ThemeName, themeNames } from "./colors";

export const themeStorageKey = "theme";
const darkQuery = "(prefers-color-scheme: dark)";

function isThemeName(value: unknown): value is ThemeName {
  return themeNames.some((name) => name === value);
}

/**
 * Runs in <head> before anything paints, so a saved choice never flashes the
 * other theme first. Storage can be blocked, in which case the system decides.
 */
export const themeScript = `try{var t=localStorage.getItem(${JSON.stringify(themeStorageKey)});if(${JSON.stringify(themeNames)}.indexOf(t)>-1)document.documentElement.dataset.theme=t}catch(e){}`;

export function readTheme(): ThemeName {
  const chosen = document.documentElement.dataset["theme"];
  if (isThemeName(chosen)) return chosen;
  return window.matchMedia(darkQuery).matches ? "dark" : "light";
}

/** The pages are built once for everyone, so the build has to assume one theme. */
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

export function chooseTheme(theme: ThemeName): void {
  document.documentElement.dataset["theme"] = theme;
  try {
    localStorage.setItem(themeStorageKey, theme);
  } catch {
    // Private browsing can refuse storage. The choice still holds for this visit.
  }
}
