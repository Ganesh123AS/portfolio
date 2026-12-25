import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { CaseStudyPart, Paragraphs } from "./case-study-part";

test("puts every paragraph under the title", () => {
  render(
    <CaseStudyPart title="The problem">
      <Paragraphs items={["First.", "Second."]} />
    </CaseStudyPart>,
  );
  expect(screen.getByRole("heading", { level: 2, name: "The problem" })).toBeVisible();
  expect(screen.getAllByRole("paragraph").map((item) => item.textContent)).toEqual([
    "First.",
    "Second.",
  ]);
});
