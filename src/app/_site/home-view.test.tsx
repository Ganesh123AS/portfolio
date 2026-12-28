import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderSite } from "@tests/support/render-site";

test("the home page shows the first screen and the highlights only", async () => {
  await renderSite("/");
  expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent("Ganesh Bhatt");
  const headings = screen.getAllByRole("heading", { level: 2 });
  expect(headings.map((heading) => heading.textContent)).toEqual(["Highlights"]);
  expect(document.title).toBe("Ganesh Bhatt | React & Next.js Frontend Developer, Nepal");
});

test("the home page is in Nepali on request, but the name stays", async () => {
  await renderSite("/", "ne");
  expect(await screen.findByRole("heading", { level: 2, name: "मुख्य काम" })).toBeVisible();
  expect(document.title).toContain("Ganesh Bhatt");
});
