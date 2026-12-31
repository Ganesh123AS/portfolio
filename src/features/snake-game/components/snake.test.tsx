import { fireEvent, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { controlFrames, fakeCanvas } from "@tests/support/frames";
import { renderOnSite } from "@tests/support/render-on-site";

import { Snake } from "./snake";

test("runs into the wall and offers another game", () => {
  const { fill } = fakeCanvas();
  const frames = controlFrames();
  renderOnSite(<Snake />);
  expect(fill).toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Medium" }));
  fireEvent.click(screen.getByRole("button", { name: "Play" }));
  fireEvent.keyDown(window, { code: "ArrowUp" });
  frames.run(20, 50);
  expect(screen.getByRole("button", { name: "Pause" })).toBeVisible();
  frames.run(60, 50);
  expect(screen.getByRole("status")).toHaveTextContent("Game over");
  expect(screen.getByRole("button", { name: "Play again" })).toBeVisible();
});
