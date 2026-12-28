import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { GamePage } from "./game-page";

test("names the game, explains it and links back and to the source", () => {
  renderOnSite(
    <GamePage
      game={{
        slug: "snake",
        name: "Sample game",
        level: "medium",
        summary: "A game.",
        how: "Press a key.",
      }}
    >
      <p>Board</p>
    </GamePage>,
  );
  expect(screen.getByRole("heading", { level: 1, name: "Sample game" })).toBeVisible();
  expect(screen.getByText("Medium")).toBeVisible();
  expect(screen.getByText("Board")).toBeVisible();
  expect(screen.getByRole("region", { name: "How to play" })).toHaveTextContent("Press a key.");
  expect(screen.getByRole("link", { name: "All games" })).toHaveAttribute("href", "/games");
  expect(screen.getByRole("link", { name: "View source" })).toHaveAttribute(
    "href",
    expect.stringContaining("/snake-game"),
  );
});
