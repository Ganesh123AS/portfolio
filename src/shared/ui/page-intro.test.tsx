import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { PageIntro } from "./page-intro";

test("opens a page with its title and a short description", () => {
  render(<PageIntro seed="skills" heading="Skills" intro="The tools I use." />);
  const heading = screen.getByRole("heading", { level: 1, name: "Skills" });
  expect(heading.nextElementSibling).toHaveTextContent("The tools I use.");
});
