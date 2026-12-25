import { render } from "@testing-library/react";
import { expect, test } from "vitest";

import { NepalFlag, UnitedKingdomFlag } from "./flags";

test.each([
  ["Nepal", NepalFlag, "0 0 24 28"],
  ["the United Kingdom", UnitedKingdomFlag, "0 0 60 36"],
])("the flag of %s keeps its shape and is hidden from screen readers", (_name, Flag, shape) => {
  const flag = render(<Flag className="size-6" />).container.querySelector("svg");
  expect(flag).toHaveAttribute("viewBox", shape);
  expect(flag).toHaveAttribute("aria-hidden", "true");
  expect(flag).toHaveClass("size-6");
});
