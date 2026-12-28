import { describe, expect, test } from "vitest";

import { messages as englishMessages } from "@/content/en/messages";
import { site as english } from "@/content/en/site";
import { messages as nepaliMessages } from "@/content/ne/messages";
import { site as nepali } from "@/content/ne/site";

const neverShownAsText = new Set([
  "slug",
  "id",
  "kind",
  "tier",
  "status",
  "level",
  "href",
  "to",
  "demo",
  "email",
  "github",
  "cv",
  "start",
  "end",
]);

const namesThatStay = new Set([
  "Ganesh Bhatt",
  "OrderMesh",
  "Legal Remit",
  "Ureka Systems",
  "dghub.io",
  "Casper Innovations",
  "Broadway Infosys",
  "nepali-sambat",
  "delite-stringify",
  "GitHub",
  "X",
  "O",
]);

const listsOfTechnology = new Set(["stack", "items"]);
const diagramNames =
  /^(platform-shell|order-operations|ai-console|eService|Socket\.io|WebRTC|Next\.js Multi-Zones)$/;

interface Text {
  readonly path: string;
  readonly value: string;
}

function collectTexts(value: unknown, path = ""): Text[] {
  if (typeof value === "string") return [{ path, value }];
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]: [string, unknown]) =>
    neverShownAsText.has(key) || listsOfTechnology.has(key)
      ? []
      : collectTexts(child, path === "" ? key : `${path}.${key}`),
  );
}

function isLeftInEnglish({ value }: Text): boolean {
  if (namesThatStay.has(value) || diagramNames.test(value)) return false;
  return !/\p{Script=Devanagari}/u.test(value);
}

describe("Nepali", () => {
  test("every text on every page and in the case studies is translated", () => {
    expect(collectTexts(nepali).filter(isLeftInEnglish)).toEqual([]);
  });

  test("every label is translated", () => {
    expect(collectTexts(nepaliMessages).filter(isLeftInEnglish)).toEqual([]);
  });

  test("the name stays the same in both languages", () => {
    expect(nepaliMessages.common.siteName).toBe("Ganesh Bhatt");
    expect(nepali.home.title).toContain("Ganesh Bhatt");
    expect(JSON.stringify([nepali, nepaliMessages])).not.toContain("गणेश");
  });

  test("both languages have the same texts in the same places", () => {
    const paths = (value: unknown): string[] => collectTexts(value).map((text) => text.path);
    expect(paths(nepali)).toEqual(paths(english));
    expect(paths(nepaliMessages)).toEqual(paths(englishMessages));
  });
});
