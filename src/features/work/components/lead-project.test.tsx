import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { bankProject } from "@tests/support/fixtures";
import { renderOnSite } from "@tests/support/render-on-site";

import { LeadProject } from "./lead-project";

test("gives the first project its problem, role and stack", () => {
  renderOnSite(<LeadProject project={bankProject} />);
  expect(screen.getByRole("heading", { level: 3, name: "Sample bank" })).toBeVisible();
  expect(screen.getByText("Staff needed one place to work.")).toBeVisible();
  expect(screen.getByText("React Developer")).toBeVisible();
  expect(screen.getByText("React, TypeScript")).toBeVisible();
  expect(screen.getByRole("link", { name: /Read the case study/ })).toHaveAttribute(
    "href",
    "/work/sample-bank",
  );
});
