import { render } from "@testing-library/react";
import { expect, test } from "vitest";

import { SharesDrawing } from "./shares-drawing";

test("is a drawing that screen readers skip", () => {
  const { container } = render(<SharesDrawing />);
  const svg = container.querySelector("svg");
  expect(svg).toHaveAttribute("aria-hidden", "true");
  expect(svg?.childElementCount).toBeGreaterThan(1);
});
