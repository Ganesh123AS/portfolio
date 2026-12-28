import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { JoiningNumbers } from "./joining-numbers";

test("equal numbers slide into the one that grows, and the score floats up", () => {
  const target = { id: 1, value: 8, column: 2, row: 0 };
  const parts = [
    { id: 1, value: 4, column: 2, row: 1 },
    { id: 2, value: 4, column: 1, row: 0 },
  ];
  const { container } = render(<JoiningNumbers join={{ target, parts }} />);
  const moves = [...container.querySelectorAll<HTMLElement>(".tile-join")].map(({ style }) => [
    style.getPropertyValue("--to-x"),
    style.getPropertyValue("--to-y"),
  ]);
  expect(moves).toEqual([
    ["0%", "100%"],
    ["100%", "0%"],
  ]);
  expect(screen.getByText("+8")).toBeInTheDocument();
});
