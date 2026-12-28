import { expect, test } from "vitest";

import { generateMetadata, generateStaticParams } from "./page";

test("each address is built with its own title", async () => {
  expect(generateStaticParams()).toContainEqual({ slug: "legal-remit" });
  const metadata = await generateMetadata({ params: Promise.resolve({ slug: "legal-remit" }) });
  expect(metadata.title).toBe("Legal Remit: Remittance Platform in React | Ganesh Bhatt");
  expect(metadata.alternates?.canonical).toBe("https://bhattganesh.com.np/work/legal-remit");
});

test("an unknown address is reported as missing", async () => {
  const params = Promise.resolve({ slug: "nothing" });
  await expect(generateMetadata({ params })).rejects.toThrow("not found");
});
