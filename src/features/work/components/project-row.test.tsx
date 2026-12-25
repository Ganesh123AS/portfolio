import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { bankProject, travelProject } from "@tests/support/fixtures";
import { renderOnSite } from "@tests/support/render-on-site";

import { ProjectRow } from "./project-row";

test("says what the system is, who it was for and what it uses", () => {
  renderOnSite(<ProjectRow project={bankProject} />);
  expect(screen.getByText("Screens for a sample bank.")).toBeVisible();
  expect(screen.getByText("Sample company")).toBeVisible();
  expect(screen.getByText("React, TypeScript")).toBeVisible();
  expect(screen.getByText("Private work")).toBeVisible();
});

test("leaves out what is not known", () => {
  renderOnSite(<ProjectRow project={travelProject} />);
  const texts = screen.getAllByRole("paragraph").map((item) => item.textContent);
  expect(texts).toEqual(["A public travel site.", "Frontend Developer"]);
});
