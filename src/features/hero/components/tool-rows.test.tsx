import { render } from "@testing-library/react";
import { expect, test } from "vitest";

import { ToolRows } from "./tool-rows";

test("is decoration that screen readers skip", () => {
  const { container } = render(<ToolRows />);
  expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
});
