import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { WindowFrame } from "./window-frame";

test("shows what is inside the window", () => {
  render(<WindowFrame>A drawing</WindowFrame>);
  expect(screen.getByText("A drawing")).toBeVisible();
});
