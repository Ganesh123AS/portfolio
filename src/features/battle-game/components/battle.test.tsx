import { act, fireEvent, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { Battle } from "./battle";
import type { BattleSceneProps } from "./battle-scene";

const { scene } = vi.hoisted(() => ({
  scene: vi.fn<(props: BattleSceneProps) => ReactElement>(),
}));
vi.mock("./battle-scene", () => ({ default: (props: BattleSceneProps) => scene(props) }));

const startGame = async (): Promise<BattleSceneProps> => {
  scene.mockReturnValue(<p>Live scene</p>);
  renderOnSite(<Battle />);
  fireEvent.click(screen.getByRole("button", { name: "Medium" }));
  fireEvent.click(screen.getByRole("button", { name: "Play" }));
  await screen.findByText("Live scene");
  const props = scene.mock.lastCall?.[0];
  if (props === undefined) throw new Error("The scene was not shown");
  return props;
};

test("loads the scene after Play and shows life, bots and level", async () => {
  const { game, onChange } = await startGame();
  const { current } = game;
  if (current === null) throw new Error("The scene has no game");
  expect(screen.getByText("Left").nextElementSibling).toHaveTextContent("20");
  expect(screen.getByText("Level").nextElementSibling).toHaveTextContent("1");

  Object.assign(current, { left: 10, hits: 1, lastDamage: 7 });
  current.guns[0].ammo = 12;
  current.player.life = 45;
  act(() => {
    onChange(current);
  });
  expect(screen.getByText("Left").nextElementSibling).toHaveTextContent("10");
  expect(screen.getByText("Level").nextElementSibling).toHaveTextContent("2");
  expect(screen.getByRole("meter", { name: "Life" })).toHaveAttribute("aria-valuenow", "45");
  expect(screen.getByText("12 / 90")).toBeInTheDocument();

  Object.assign(current, { left: 6, isOver: true });
  act(() => {
    onChange(current);
  });
  expect(screen.getByText("You finished 7 of 21")).toBeVisible();
});

test("reads the keys and the mouse while the game runs", async () => {
  const { controls } = await startGame();
  fireEvent.keyDown(window, { code: "KeyW" });
  expect(controls.current.held.has("KeyW")).toBe(true);
  fireEvent.keyUp(window, { code: "KeyW" });
  expect(controls.current.held.has("KeyW")).toBe(false);
  fireEvent.keyDown(window, { code: "KeyR" });
  fireEvent.keyDown(window, { code: "Digit2" });
  fireEvent.keyDown(window, { code: "KeyO" });
  fireEvent.click(screen.getByRole("button", { name: "Scope and zoom" }));
  expect(controls.current.wishes).toEqual(["reload", "second", "scope", "scope"]);

  fireEvent.keyDown(window, { code: "Space" });
  fireEvent.click(screen.getByRole("button", { name: "Pause" }));
  expect(controls.current.held.size).toBe(0);
});

test("says so when somebody wins", async () => {
  const { game, onChange } = await startGame();
  const { current } = game;
  if (current === null) throw new Error("The scene has no game");
  Object.assign(current, { left: 0, isWon: true, isOver: true });
  act(() => {
    onChange(current);
  });
  expect(screen.getByText("You won. Last one standing")).toBeVisible();
});

test("says so when the browser cannot show 3D", async () => {
  vi.spyOn(console, "error").mockReturnValue();
  scene.mockImplementation(() => {
    throw new Error("No WebGL");
  });
  renderOnSite(<Battle />);
  fireEvent.click(screen.getByRole("button", { name: "Medium" }));
  fireEvent.click(screen.getByRole("button", { name: "Play" }));
  expect(await screen.findByText(/cannot show 3D/)).toBeInTheDocument();
});
