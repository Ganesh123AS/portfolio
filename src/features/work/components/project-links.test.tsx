import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { bankProject, libraryProject, officeProject } from "@tests/support/fixtures";
import { renderOnSite } from "@tests/support/render-on-site";

import { ProjectLinks } from "./project-links";

test("names the project in the link to its case study", () => {
  renderOnSite(<ProjectLinks project={bankProject} />);
  expect(screen.getByRole("link", { name: "Read the case study: Sample bank" })).toHaveAttribute(
    "href",
    "/work/sample-bank",
  );
});

test("links to the public package", () => {
  renderOnSite(<ProjectLinks project={libraryProject} />);
  expect(screen.getByRole("link", { name: /npm package/ })).toHaveAttribute(
    "href",
    "https://npm.example.com/sample-library",
  );
});

test("shows nothing when there is nothing to open", () => {
  renderOnSite(<ProjectLinks project={officeProject} />);
  expect(screen.queryByRole("link")).not.toBeInTheDocument();
});
