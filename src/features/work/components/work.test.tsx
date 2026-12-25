import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { bankProject, libraryProject, officeProject, travelProject } from "@tests/support/fixtures";
import { renderOnSite } from "@tests/support/render-on-site";

import { Work } from "./work";

test("puts professional work first and personal work at the end", () => {
  renderOnSite(
    <Work
      id="projects"
      content={{
        heading: "Systems I have worked on",
        projects: [libraryProject, bankProject, travelProject, officeProject],
      }}
    />,
  );
  const names = screen
    .getAllByRole("heading")
    .map((heading) => `${heading.tagName} ${heading.textContent}`);
  expect(names).toEqual([
    "H2 Systems I have worked on",
    "H3 Sample bank",
    "H3 Sample travel",
    "H3 Sample office",
    "H3 Personal and open source",
    "H4 sample-library",
  ]);
});

test("has no personal group when there is no personal work", () => {
  renderOnSite(<Work id="projects" content={{ heading: "Work", projects: [bankProject] }} />);
  expect(screen.queryByText("Personal and open source")).not.toBeInTheDocument();
});
