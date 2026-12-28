import { expect, test } from "vitest";

import { metadata } from "./page";

test("search engines get the name, the address and the social picture", () => {
  expect(metadata.title).toBe("Ganesh Bhatt | React & Next.js Frontend Developer, Nepal");
  expect(metadata.alternates?.canonical).toBe("https://bhattganesh.com.np/");
  expect(metadata.openGraph?.images).toEqual([
    {
      url: "https://bhattganesh.com.np/social.jpg",
      width: 1200,
      height: 630,
      alt: "Ganesh Bhatt, frontend developer in Kathmandu",
    },
  ]);
});
