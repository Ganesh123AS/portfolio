import { expect, test } from "vitest";

import { generateMetadata, generateStaticParams } from "./page";

test("each menu page is built with its own title and address", async () => {
  const pages = generateStaticParams();
  expect(pages.map(({ page }) => page)).toEqual([
    "work",
    "lab",
    "games",
    "experience",
    "skills",
    "contact",
  ]);
  const metadata = await generateMetadata({ params: Promise.resolve({ page: "skills" }) });
  expect(metadata.title).toBe("React, Next.js & TypeScript Skills | Ganesh Bhatt");
  expect(metadata.alternates?.canonical).toBe("https://bhattganesh.com.np/skills");
});
