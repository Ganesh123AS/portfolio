import { fireEvent, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { MemoryMatch } from "./memory-match";

const turn = (card: number): void => {
  fireEvent.click(screen.getByRole("button", { name: new RegExp(`^Card ${card}:`) }));
};

test("shows a card, hides a wrong pair again and ends with every pair", async () => {
  vi.spyOn(Math, "random").mockReturnValue(0);
  renderOnSite(<MemoryMatch />);
  fireEvent.click(screen.getByRole("button", { name: "Medium" }));
  fireEvent.click(screen.getByRole("button", { name: "Play" }));
  turn(1);
  expect(screen.getByRole("button", { name: "Card 1: code" })).toBeVisible();
  turn(2);
  expect(screen.getByRole("button", { name: "Card 2: database" })).toBeVisible();
  expect(await screen.findByRole("button", { name: "Card 1: closed" })).toBeVisible();

  for (let card = 1; card <= 8; card += 1) {
    turn(card);
    turn(card + 8);
  }
  expect(screen.getByRole("status")).toHaveTextContent("You found every pair");
  expect(screen.getByText("Turns").nextElementSibling).toHaveTextContent("9");
  expect(screen.getByText("Score").nextElementSibling).toHaveTextContent("95");
});
