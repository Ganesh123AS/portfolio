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

test("offers a demo only when it exists", () => {
  const { rerender } = renderOnSite(
    <ProjectLinks project={{ ...officeProject, demo: "kyc-form" }} />,
  );
  expect(screen.getByRole("link", { name: "Try the demo: Sample office" })).toHaveAttribute(
    "href",
    "/lab/kyc-form",
  );
  rerender(<p>Next</p>);
  renderOnSite(<ProjectLinks project={{ ...officeProject, demo: "not-built" }} />);
  expect(screen.queryByRole("link")).not.toBeInTheDocument();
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
