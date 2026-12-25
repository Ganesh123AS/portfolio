import type { OpenSourceProject } from "@/core/content/types";

export const nepaliSambat: OpenSourceProject = {
  tier: "open-source",
  slug: "nepali-sambat",
  name: "nepali-sambat",
  summary: "A React date picker and converter for Bikram Sambat and Gregorian dates.",
  problem:
    "Nepal's official calendar has months of 29 to 32 days that follow no formula, so ordinary date pickers cannot show it.",
  status: "public-code",
  role: "Author",
  stack: ["React", "TypeScript"],
  links: [
    { kind: "source", href: "https://github.com/Ganesh123AS/nepali-sambat" },
    { kind: "npm", href: "https://www.npmjs.com/package/nepali-sambat" },
  ],
  demo: "nepali-dates",
};

export const deliteStringify: OpenSourceProject = {
  tier: "open-source",
  slug: "delite-stringify",
  name: "delite-stringify",
  summary: "A serializer with no dependencies for the values JSON loses.",
  problem:
    "JSON.stringify drops undefined, turns NaN into null, empties a Map or Set, and stops at a BigInt.",
  status: "public-code",
  role: "Author",
  stack: ["TypeScript"],
  links: [
    { kind: "source", href: "https://github.com/Ganesh123AS/delite" },
    { kind: "npm", href: "https://www.npmjs.com/package/delite-stringify" },
  ],
  demo: "serializer",
};
