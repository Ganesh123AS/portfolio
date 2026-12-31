import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { TicTacToe } from "./tic-tac-toe";

const cell = (row: number, column: number): HTMLElement =>
  screen.getByRole("button", { name: new RegExp(`Row ${row}, column ${column}:`) });

test("the computer answers each move, and three in a row wins", async () => {
  vi.spyOn(Math, "random").mockReturnValue(0);
  renderOnSite(<TicTacToe />);
  await userEvent.click(screen.getByRole("button", { name: "Easy" }));
  await userEvent.click(screen.getByRole("button", { name: "Play" }));
  await userEvent.click(cell(3, 1));
  expect(await screen.findByRole("button", { name: "Row 1, column 1: O" })).toBeVisible();
  await userEvent.click(cell(3, 2));
  expect(await screen.findByRole("button", { name: "Row 1, column 2: O" })).toBeVisible();
  await userEvent.click(cell(1, 1));
  await userEvent.click(cell(3, 3));
  expect(screen.getByRole("status")).toHaveTextContent("You won");
  expect(screen.getByText("Score").nextElementSibling).toHaveTextContent("1");

  await userEvent.click(screen.getByRole("button", { name: "Play again" }));
  expect(screen.getAllByRole("button", { name: /empty/ })).toHaveLength(9);
});

test("on hard the computer takes the win it is offered", async () => {
  renderOnSite(<TicTacToe />);
  await userEvent.click(screen.getByRole("button", { name: "Hard" }));
  await userEvent.click(screen.getByRole("button", { name: "Play" }));
  for (let turn = 0; turn < 4 && screen.queryByRole("status") === null; turn += 1) {
    const free = screen.getAllByRole("button", { name: /empty/ }).at(-1);
    if (free) await userEvent.click(free);
    await vi.waitFor(() => {
      const isOver = screen.queryByRole("status") !== null;
      const marks = screen.getAllByRole("button", { name: /: O$/ }).length;
      expect(isOver || marks === turn + 1).toBe(true);
    });
  }
  expect(screen.getByRole("status")).toHaveTextContent("The computer won");
});
