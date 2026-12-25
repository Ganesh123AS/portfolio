import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { TagList } from "./tag-list";

test("lists the tags", () => {
  render(<TagList tags={["React", "Zod"]} />);
  expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual(["React", "Zod"]);
});

test("shows nothing without tags", () => {
  const { container } = render(<TagList tags={[]} />);
  expect(container).toBeEmptyDOMElement();
});
