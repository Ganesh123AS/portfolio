import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { NotFound } from "./not-found";

test.each([
  ["en", "Go to the home page"],
  ["ne", "गृहपृष्ठमा जानुहोस्"],
] as const)("in %s it leads home", (locale, name) => {
  renderOnSite(<NotFound />, { locale });
  expect(screen.getByRole("heading", { level: 1 })).toBeVisible();
  expect(screen.getByRole("link", { name })).toHaveAttribute("href", "/");
});
