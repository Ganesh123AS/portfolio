import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderSite } from "@tests/support/render-site";

test("a game opens at its own address with a Play button, in the chosen language", async () => {
  await renderSite("/games/tic-tac-toe", "ne");
  expect(await screen.findByRole("heading", { level: 1, name: "टिक-ट्याक-टो" })).toBeVisible();
  expect(await screen.findByRole("button", { name: "खेल्नुहोस्" })).toBeVisible();
  expect(document.title).toContain("Ganesh Bhatt");
});

test("an unknown game says that the page does not exist", async () => {
  await renderSite("/games/nothing");
  expect(
    await screen.findByRole("heading", { level: 1, name: "This page does not exist" }),
  ).toBeVisible();
});
