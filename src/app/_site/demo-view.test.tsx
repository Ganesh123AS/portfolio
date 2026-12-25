import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderSite } from "@tests/support/render-site";

test("a demo opens at its own address, in the chosen language", async () => {
  await renderSite("/lab/kyc-form", "ne");
  expect(await screen.findByRole("heading", { level: 1, name: "KYC फारम बिल्डर" })).toBeVisible();
  expect(await screen.findByRole("textbox", { name: "पूरा नाम" })).toBeVisible();
  expect(document.title).toBe("KYC फारम बिल्डर | Ganesh Bhatt");
});

test("an unknown demo says that the page does not exist", async () => {
  await renderSite("/lab/nothing");
  expect(
    await screen.findByRole("heading", { level: 1, name: "This page does not exist" }),
  ).toBeVisible();
});
