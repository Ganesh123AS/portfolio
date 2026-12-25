import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { bankProject, officeProject, travelProject } from "@tests/support/fixtures";
import { renderOnSite } from "@tests/support/render-on-site";

import { ProjectTile } from "./project-tile";

test("leads to the case study or the live site, when there is one", () => {
  renderOnSite(
    <ul>
      <ProjectTile project={bankProject} />
      <ProjectTile project={travelProject} />
      <ProjectTile project={officeProject} />
    </ul>,
  );
  expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
    "/work/sample-bank",
    "https://travel.example.com/",
  ]);
  expect(screen.getByRole("heading", { name: "Sample office" })).toBeVisible();
});
