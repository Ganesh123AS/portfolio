import { render } from "@testing-library/react";
import { expect, test } from "vitest";

import { RemitDrawing } from "./remit-drawing";

test("is a drawing that screen readers skip", () => {
  const { container } = render(<RemitDrawing />);
  const svg = container.querySelector("svg");
  expect(svg).toHaveAttribute("aria-hidden", "true");
  expect(svg?.childElementCount).toBeGreaterThan(1);
});
