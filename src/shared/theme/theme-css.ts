import { defaultTheme, type ThemeColors, type ThemeName, themeNames, themes } from "./colors";

export function toCssVariable(token: string): string {
  return `--${token.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;
}

function declarations(name: ThemeName): string {
  const colors: ThemeColors = themes[name];
  const variables = Object.entries(colors)
    .map(([token, value]: [string, string]) => `${toCssVariable(token)}:${value}`)
    .join(";");
  return `${variables};color-scheme:${name}`;
}

export function buildThemeCss(): string {
  const chosen = themeNames.map((name) => `:root[data-theme="${name}"]{${declarations(name)}}`);
  return [`:root{${declarations(defaultTheme)}}`, ...chosen].join("");
}
