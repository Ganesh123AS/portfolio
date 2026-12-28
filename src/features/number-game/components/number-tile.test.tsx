import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { NumberTile } from "./number-tile";

test("stands in its own column, with the lowest row at the bottom", () => {
  const { container } = render(<NumberTile value={128} column={2} row={0} isChosen />);
  expect(container.firstElementChild).toHaveStyle({ transform: "translate(200%, 600%)" });
  expect(screen.getByText("128")).toHaveClass("outline-ink");
  expect(container.querySelector(".tile-drop, .tile-pop")).toBeNull();
});

test("moves only when it was just dropped or joined", () => {
  const drop = { ["--time" as string]: "400ms" };
  const { container } = render(<NumberTile value={4} column={0} row={1} drop={drop} isJoined />);
  expect(container.firstElementChild).toHaveClass("tile-slide");
  const place = container.querySelector<HTMLElement>(".number-place");
  expect(place?.style.getPropertyValue("--time")).toBe("400ms");
  expect(container.querySelector(".tile-drop .tile-pop")).toHaveTextContent("4");
});
