import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { endAnimation } from "@tests/support/frames";

import { FallingNumber } from "./falling-number";

test("falls to the top of its column, waits when the game waits, and then lands", () => {
  const onLand = vi.fn<() => void>();
  const props = { value: 8, column: 1, height: 3, seconds: 6, onLand };
  const { container, rerender } = render(<FallingNumber {...props} isMoving />);
  const moving = container.firstElementChild;
  expect(moving).toHaveStyle({ animationDuration: "3s", animationPlayState: "running" });
  rerender(<FallingNumber {...props} isMoving={false} />);
  expect(moving).toHaveStyle({ animationPlayState: "paused" });

  endAnimation(screen.getByText("8"));
  expect(onLand).not.toHaveBeenCalled();
  if (moving) endAnimation(moving);
  expect(onLand).toHaveBeenCalledOnce();
});
