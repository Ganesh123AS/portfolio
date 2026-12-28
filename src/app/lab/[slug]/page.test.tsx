import { expect, test } from "vitest";

import { generateMetadata, generateStaticParams } from "./page";

test("each address is built with its own title", async () => {
  expect(generateStaticParams()).toContainEqual({ slug: "kyc-form" });
  const metadata = await generateMetadata({ params: Promise.resolve({ slug: "kyc-form" }) });
  expect(metadata.title).toBe("KYC Form Builder in React | Ganesh Bhatt");
  expect(metadata.alternates?.canonical).toBe("https://bhattganesh.com.np/lab/kyc-form");
});

test("an unknown address is reported as missing", async () => {
  const params = Promise.resolve({ slug: "nothing" });
  await expect(generateMetadata({ params })).rejects.toThrow("not found");
});
