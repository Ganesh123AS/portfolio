import { fireEvent, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { controlFrames, fakeCanvas } from "@tests/support/frames";
import { renderOnSite } from "@tests/support/render-on-site";

import { BrickBreaker } from "./brick-breaker";

const read = (label: string): string =>
  screen.getByText(label).nextElementSibling?.textContent ?? "";

test("serves with Space, breaks bricks and ends after three missed balls", () => {
  fakeCanvas();
  const frames = controlFrames();
  renderOnSite(<BrickBreaker />);
  fireEvent.click(screen.getByRole("button", { name: "Medium" }));
  fireEvent.click(screen.getByRole("button", { name: "Play" }));
  fireEvent.keyDown(window, { code: "ArrowLeft" });
  frames.run(20);
  fireEvent.keyUp(window, { code: "ArrowLeft" });
  expect(read("Lives")).toBe("3");

  for (let ball = 0; ball < 60 && screen.queryByRole("status") === null; ball += 1) {
    fireEvent.keyDown(window, { code: "Space" });
    frames.run(60, 50);
  }
  expect(screen.getByRole("status")).toHaveTextContent("Game over");
  expect(read("Lives")).toBe("0");
  expect(Number(read("Score"))).toBeGreaterThan(0);
});
