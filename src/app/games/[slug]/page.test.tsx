import { expect, test } from "vitest";

import { generateMetadata, generateStaticParams } from "./page";

test("each game is built with its own title and address", async () => {
  expect(generateStaticParams()).toHaveLength(6);
  const metadata = await generateMetadata({ params: Promise.resolve({ slug: "sky-runner" }) });
  expect(metadata.title).toBe("Sky Runner: a 3D Game in Three.js | Ganesh Bhatt");
  expect(metadata.alternates?.canonical).toBe("https://bhattganesh.com.np/games/sky-runner");
});

test("an unknown address is reported as missing", async () => {
  const params = Promise.resolve({ slug: "nothing" });
  await expect(generateMetadata({ params })).rejects.toThrow("not found");
});
