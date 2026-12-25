import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { Canvas } from "./canvas";

test("holds a drawing and hides it from screen readers", () => {
  render(
    <Canvas>
      <circle data-testid="dot" r={4} />
    </Canvas>,
  );
  expect(screen.getByTestId("dot").closest("svg")).toHaveAttribute("aria-hidden", "true");
});
