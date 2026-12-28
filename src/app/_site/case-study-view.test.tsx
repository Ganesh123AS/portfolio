import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderSite } from "@tests/support/render-site";

test("a case study opens at its own address", async () => {
  await renderSite("/work/legal-remit");
  expect(await screen.findByRole("heading", { level: 1, name: "Legal Remit" })).toBeVisible();
  expect(document.title).toBe("Legal Remit: Remittance Platform in React | Ganesh Bhatt");
});

test("an unknown case study says that the page does not exist", async () => {
  await renderSite("/work/nothing");
  expect(
    await screen.findByRole("heading", { level: 1, name: "This page does not exist" }),
  ).toBeVisible();
});
