import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { NotFound } from "./not-found";

test.each([
  ["/", "Go to the home page", "/"],
  ["/ne/nothing", "गृहपृष्ठमा जानुहोस्", "/ne"],
])("at %s it leads home in the same language", (path, name, home) => {
  renderOnSite(<NotFound />, path);
  expect(screen.getByRole("heading", { level: 1 })).toBeVisible();
  expect(screen.getByRole("link", { name })).toHaveAttribute("href", home);
});
