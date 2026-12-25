import { describe, expect, test } from "vitest";

import { pagePaths } from "@/content/page-paths";
import { inEveryLocale, isLocale, nextLocale } from "@/core/locale";

describe("language", () => {
  test("the switch goes from English to Nepali and back", () => {
    expect(nextLocale("en")).toBe("ne");
    expect(nextLocale("ne")).toBe("en");
  });

  test("only the two languages are accepted", () => {
    expect(["en", "ne", "fr", "", null].filter(isLocale)).toEqual(["en", "ne"]);
  });

  test("content is built once for each language", () => {
    expect(inEveryLocale((locale) => `hello ${locale}`)).toEqual({
      en: "hello en",
      ne: "hello ne",
    });
  });

  test("no address shows a language", () => {
    expect(pagePaths.filter((path) => /^\/(en|ne)(\/|$)/.test(path))).toEqual([]);
    expect(new Set(pagePaths).size).toBe(pagePaths.length);
  });
});
