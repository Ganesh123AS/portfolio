import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { bankProject, officeProject, travelProject } from "@tests/support/fixtures";
import { renderOnSite } from "@tests/support/render-on-site";

import { Highlights } from "./highlights";

test("shows each system briefly and leads to all work", () => {
  renderOnSite(
    <Highlights
      id="highlights"
      content={{
        heading: "Highlights",
        intro: "What I have worked on.",
        projects: [
          bankProject,
          { ...bankProject, slug: "second-bank", name: "Second bank" },
          travelProject,
          officeProject,
        ],
      }}
    />,
  );
  const names = screen.getAllByRole("heading", { level: 3 }).map((item) => item.textContent);
  expect(names).toEqual(["Sample bank", "Second bank", "Sample travel", "Sample office"]);
  expect(screen.getByRole("link", { name: "Second bank" })).toHaveAttribute(
    "href",
    "/work/second-bank",
  );
  expect(screen.getByRole("link", { name: "Sample travel" })).toHaveAttribute(
    "href",
    "https://travel.example.com/",
  );
  expect(screen.queryByRole("link", { name: "Sample office" })).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "See all my work" })).toHaveAttribute("href", "/work");
});
