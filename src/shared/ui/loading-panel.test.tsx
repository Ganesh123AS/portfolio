import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { LoadingPanel } from "./loading-panel";

test("says what is loading and hides the moving bars from screen readers", () => {
  render(<LoadingPanel label="Loading the game" className="size-full" />);
  const panel = screen.getByRole("status");
  expect(panel).toHaveTextContent("Loading the game");
  expect(panel).toHaveClass("size-full");
  expect(panel.querySelectorAll("[aria-hidden=true] .loading-bar")).toHaveLength(5);
});
