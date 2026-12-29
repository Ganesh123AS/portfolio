import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { games } from "@/content/en/games";
import { renderOnSite } from "@tests/support/render-on-site";

import { Games } from "./games";

test("shows seven cards, Sky runner first and then from easy to advanced, that each open a game", () => {
  renderOnSite(<Games id="list" content={games} />);
  const cards = screen.getAllByRole("link");
  expect(cards.map((card) => card.getAttribute("href"))).toEqual([
    "/games/sky-runner",
    "/games/tic-tac-toe",
    "/games/memory-match",
    "/games/number-merge",
    "/games/snake",
    "/games/brick-breaker",
    "/games/last-standing",
  ]);
  expect(cards[0]).toHaveTextContent("Advanced");
  expect(cards[1]).toHaveTextContent("Easy");
});
