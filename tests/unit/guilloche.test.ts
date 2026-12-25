import { describe, expect, test } from "vitest";

import { createGuilloche, guillocheSize } from "@/shared/guilloche/geometry";

describe("guilloche", () => {
  test("the same seed always draws the same mark", () => {
    expect(createGuilloche("ordermesh", 9)).toEqual(createGuilloche("ordermesh", 9));
  });

  test("different projects get different marks", () => {
    const slugs = ["ordermesh", "legal-remit", "nepali-sambat", "delite-stringify"];
    const paths = slugs.map((slug) => createGuilloche(slug, 9)[0]?.path);
    expect(new Set(paths).size).toBe(slugs.length);
  });

  test("the lines stay inside the picture", () => {
    for (const seed of ["a", "b", "c", "application-draft", "application-approved"]) {
      const numbers = createGuilloche(seed, 9)
        .flatMap((ring) => ring.path.match(/-?\d+/g) ?? [])
        .map(Number);
      expect(Math.min(...numbers)).toBeGreaterThanOrEqual(0);
      expect(Math.max(...numbers)).toBeLessThanOrEqual(guillocheSize);
    }
  });
});
