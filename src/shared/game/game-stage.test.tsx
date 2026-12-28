import { fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { GameCounter, GameStage } from "./game-stage";
import { useGameSession } from "./use-game-session";

const onStart = vi.fn<() => void>();

const SampleGame = (): ReactElement => {
  const session = useGameSession("snake", onStart);
  return (
    <GameStage session={session} status={<GameCounter label="Lives" value={3} />}>
      <button
        type="button"
        onClick={() => {
          session.finish(1250);
        }}
      >
        Finish
      </button>
    </GameStage>
  );
};

test("plays, pauses, ends and keeps the best score for the next visit", async () => {
  const scroll = vi.spyOn(Element.prototype, "scrollIntoView");
  const { unmount } = renderOnSite(<SampleGame />);
  await userEvent.click(screen.getByRole("button", { name: "Play" }));
  expect(onStart).toHaveBeenCalledOnce();
  expect(scroll).toHaveBeenCalledWith({ block: "nearest" });

  await userEvent.click(screen.getByRole("button", { name: "Pause" }));
  expect(screen.getByRole("status")).toHaveTextContent("Paused");
  await userEvent.click(screen.getByRole("button", { name: "Continue" }));
  expect(onStart).toHaveBeenCalledOnce();

  await userEvent.click(screen.getByRole("button", { name: "Finish" }));
  expect(screen.getByRole("status")).toHaveTextContent("Game over");
  expect(screen.getByRole("button", { name: "Play again" })).toBeVisible();
  unmount();

  renderOnSite(<SampleGame />);
  expect(screen.getByText("Best").nextElementSibling).toHaveTextContent("1,250");
  expect(screen.getByText("Score").nextElementSibling).toHaveTextContent("0");
});

test("pauses by itself when the visitor leaves the tab", async () => {
  renderOnSite(<SampleGame />);
  await userEvent.click(screen.getByRole("button", { name: "Play" }));
  const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
  fireEvent(document, new Event("visibilitychange"));
  hidden.mockRestore();
  expect(screen.getByRole("button", { name: "Continue" })).toBeVisible();
});

test("cannot be started before the page is able to answer", () => {
  const page = document.createElement("div");
  page.innerHTML = renderToString(<SampleGame />);
  expect(page.querySelector("button:disabled")).not.toBeNull();
});
