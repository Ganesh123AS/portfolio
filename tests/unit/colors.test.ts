import { describe, expect, test } from "vitest";

import {
  buildThemeCss,
  numberColors,
  readNumberColor,
  type ThemeColors,
  themeNames,
  themes,
} from "@/shared/theme";

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((start) => {
    const channel = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(first: string, second: string): number {
  const [light = 0, dark = 0] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

type Pair = readonly [text: keyof ThemeColors, background: keyof ThemeColors];

const textPairs: readonly Pair[] = [
  ["ink", "paper"],
  ["ink", "surface"],
  ["inkSoft", "paper"],
  ["inkSoft", "surface"],
  ["engrave", "paper"],
  ["engrave", "surface"],
  ["stamp", "paper"],
  ["stamp", "surface"],
  ["hold", "paper"],
  ["hold", "surface"],
  ["onEngrave", "engrave"],
  ["onStamp", "stamp"],
  ["onPanel", "panel"],
  ["plateInk", "plate"],
  ["plateInk", "plateMid"],
  ["plateInk", "plateSoft"],
  ["platePaper", "plateInk"],
];

describe.each(themeNames)("%s theme", (name) => {
  test.each(textPairs)("%s on %s passes WCAG AA", (text, background) => {
    const colors = themes[name];
    expect(contrast(colors[text], colors[background])).toBeGreaterThanOrEqual(4.5);
  });

  test("every colour reaches the CSS", () => {
    for (const value of Object.values(themes[name])) {
      expect(buildThemeCss()).toContain(value);
    }
  });
});

test("every number has its own readable colour", () => {
  expect(new Set(numberColors.map(({ fill }) => fill)).size).toBe(numberColors.length);
  for (const { fill, text } of numberColors) {
    expect(contrast(fill, text)).toBeGreaterThanOrEqual(4.5);
  }
  expect(readNumberColor(2)).toBe(numberColors[0]);
  expect(readNumberColor(2048)).toBe(numberColors[10]);
});
