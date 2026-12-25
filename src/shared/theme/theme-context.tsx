import {
  createContext,
  type ReactElement,
  type ReactNode,
  use,
  useMemo,
  useSyncExternalStore,
} from "react";

import { type ThemeColors, type ThemeName, themes } from "./colors";
import { chooseTheme, readTheme, readThemeAtBuild, subscribeToTheme } from "./theme-store";

export interface ThemeContextValue {
  readonly theme: ThemeName;
  readonly colors: ThemeColors;
  readonly setTheme: (theme: ThemeName) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  readonly children: ReactNode;
}

/** Wraps the whole site. Everything that needs a colour or the theme asks here. */
export function ThemeProvider({ children }: ThemeProviderProps): ReactElement {
  const theme = useSyncExternalStore<ThemeName>(subscribeToTheme, readTheme, readThemeAtBuild);
  const value = useMemo<ThemeContextValue>(
    () => ({ theme, colors: themes[theme], setTheme: chooseTheme }),
    [theme],
  );
  return <ThemeContext value={value}>{children}</ThemeContext>;
}

export function useTheme(): ThemeContextValue {
  const value = use(ThemeContext);
  if (value === null) throw new Error("useTheme must be used inside <ThemeProvider>");
  return value;
}
