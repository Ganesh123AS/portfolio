import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { Separator } from "./separator";

test("is silent as decoration and announced when it has meaning", () => {
  const { rerender } = render(<Separator />);
  expect(screen.queryByRole("separator")).not.toBeInTheDocument();
  rerender(<Separator decorative={false} orientation="vertical" />);
  expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
});
