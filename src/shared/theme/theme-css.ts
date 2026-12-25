import { type ThemeColors, type ThemeName, themes } from "./colors";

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
  return [
    `:root{${declarations("light")}}`,
    `@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){${declarations("dark")}}}`,
    `:root[data-theme="dark"]{${declarations("dark")}}`,
  ].join("");
}
