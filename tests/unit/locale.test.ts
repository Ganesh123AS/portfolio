import { describe, expect, test } from "vitest";

import { localeFromPathname, localizePath } from "@/core/locale";

describe("language in the address", () => {
  test.each([
    ["/", "en"],
    ["/work/ordermesh", "en"],
    ["/ne", "ne"],
    ["/ne/work/ordermesh", "ne"],
    ["/news", "en"],
  ])("%s is %s", (path, locale) => {
    expect(localeFromPathname(path)).toBe(locale);
  });

  test.each([
    ["/", "/ne"],
    ["/work/ordermesh", "/ne/work/ordermesh"],
    ["/ne/work/ordermesh", "/ne/work/ordermesh"],
  ] as const)("%s in Nepali is %s", (path, expected) => {
    expect(localizePath(path, "ne")).toBe(expected);
  });

  test.each([
    ["/ne", "/"],
    ["/ne/lab/kyc-form", "/lab/kyc-form"],
    ["/lab/kyc-form", "/lab/kyc-form"],
  ] as const)("%s in English is %s", (path, expected) => {
    expect(localizePath(path, "en")).toBe(expected);
  });
});
