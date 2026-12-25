import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { VerdictLabel } from "./verdict-label";

test.each([
  ["same", "Same"],
  ["changed", "Changed"],
  ["lost", "Lost"],
  ["failed", "Failed"],
] as const)("writes %s in words", (verdict, text) => {
  renderOnSite(<VerdictLabel verdict={verdict} />);
  expect(screen.getByText(text)).toBeVisible();
});
