import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { SkillUsesPanel } from "./skill-uses-panel";

test("links to the places where the skill was used and leaves out empty groups", () => {
  renderOnSite(
    <SkillUsesPanel
      skill="React.js"
      uses={[{ kind: "project", name: "Sample bank", to: "/work/sample-bank" }]}
    />,
  );
  expect(screen.getByRole("link", { name: "Sample bank" })).toHaveAttribute(
    "href",
    "/work/sample-bank",
  );
  expect(screen.getByRole("heading", { name: "Projects" })).toBeVisible();
  expect(screen.queryByRole("heading", { name: "Jobs" })).not.toBeInTheDocument();
});
