import { createContext, use } from "react";

import type { ThemeColors, ThemeName } from "./colors";

export interface ThemeContextValue {
  readonly theme: ThemeName;
  readonly colors: ThemeColors;
  readonly setTheme: (theme: ThemeName) => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme(): ThemeContextValue {
  const value = use(ThemeContext);
  if (value === null) throw new Error("useTheme must be used inside <ThemeProvider>");
  return value;
}
