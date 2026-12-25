import { type ThemeColors, type ThemeName, themes } from "./colors";

/** `inkSoft` becomes `--ink-soft`. */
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

/**
 * Follows the system until the visitor chooses, then follows the choice. Pure
 * CSS, so the first paint is already in the right theme.
 */
export function buildThemeCss(): string {
  return [
    `:root{${declarations("light")}}`,
    `@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){${declarations("dark")}}}`,
    `:root[data-theme="dark"]{${declarations("dark")}}`,
  ].join("");
}
