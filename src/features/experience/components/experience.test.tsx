import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { currentJob } from "@tests/support/fixtures";
import { renderOnSite } from "@tests/support/render-on-site";

import { Experience } from "./experience";

test("lists the jobs and the education", () => {
  renderOnSite(
    <Experience
      id="jobs"
      content={{
        heading: "Where I have worked",
        jobs: [currentJob, { ...currentJob, company: "Earlier company", end: "2025-03" }],
        education: [{ award: "BSc", place: "Sample University", start: "2017-06", end: "2022-08" }],
      }}
    />,
  );
  const headings = screen.getAllByRole("heading", { level: 3 });
  expect(headings.map((heading) => heading.textContent)).toEqual(["Sample company", "Education"]);
  expect(screen.getAllByRole("tab")).toHaveLength(2);
  expect(screen.getByText("Sample University, Jun 2017 to Aug 2022")).toBeVisible();
});
