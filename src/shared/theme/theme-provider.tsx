import { type ReactElement, type ReactNode, useMemo, useSyncExternalStore } from "react";

import { type ThemeName, themes } from "./colors";
import { ThemeContext, type ThemeContextValue } from "./theme-context";
import { chooseTheme, readTheme, readThemeAtBuild, subscribeToTheme } from "./theme-store";

export interface ThemeProviderProps {
  readonly children: ReactNode;
}

export const ThemeProvider = ({ children }: ThemeProviderProps): ReactElement => {
  const theme = useSyncExternalStore<ThemeName>(subscribeToTheme, readTheme, readThemeAtBuild);
  const value = useMemo<ThemeContextValue>(
    () => ({ theme, colors: themes[theme], setTheme: chooseTheme }),
    [theme],
  );
  return <ThemeContext value={value}>{children}</ThemeContext>;
};
