import { fireEvent, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { NumberMerge } from "./number-merge";

const board = (): HTMLElement => screen.getByRole("img", { name: /Number board/ });

test("merges with the arrow keys and with a swipe, but only while playing", () => {
  vi.spyOn(Math, "random").mockReturnValue(0);
  renderOnSite(<NumberMerge />);
  fireEvent.keyDown(window, { code: "ArrowLeft" });
  expect(board()).toHaveAccessibleName("Number board with these tiles: 2, 2");

  fireEvent.click(screen.getByRole("button", { name: "Play" }));
  fireEvent.keyDown(window, { code: "ArrowLeft" });
  expect(board()).toHaveAccessibleName("Number board with these tiles: 4, 2");
  expect(screen.getByText("Score").nextElementSibling).toHaveTextContent("4");

  const before = board().textContent;
  fireEvent.pointerDown(board(), { clientX: 10, clientY: 10, buttons: 1 });
  fireEvent.pointerMove(board(), { clientX: 12, clientY: 90, buttons: 1 });
  expect(board().textContent).not.toBe(before);
});
