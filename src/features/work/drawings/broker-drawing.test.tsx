import { render } from "@testing-library/react";
import { expect, test } from "vitest";

import { BrokerDrawing } from "./broker-drawing";

test("is a drawing that screen readers skip", () => {
  const { container } = render(<BrokerDrawing />);
  const svg = container.querySelector("svg");
  expect(svg).toHaveAttribute("aria-hidden", "true");
  expect(svg?.childElementCount).toBeGreaterThan(1);
});
