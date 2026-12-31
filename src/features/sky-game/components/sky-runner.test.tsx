import { act, fireEvent, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { SkyRunner } from "./sky-runner";
import type { SkySceneProps } from "./sky-scene";

const { scene } = vi.hoisted(() => ({ scene: vi.fn<(props: SkySceneProps) => ReactElement>() }));
vi.mock("./sky-scene", () => ({ default: (props: SkySceneProps) => scene(props) }));

test("loads the scene after Play and shows what happens in it", async () => {
  scene.mockReturnValue(<p>Live scene</p>);
  renderOnSite(<SkyRunner />);
  expect(screen.queryByText("Live scene")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Medium" }));
  fireEvent.click(screen.getByRole("button", { name: "Play" }));
  expect(await screen.findByText("Live scene")).toBeInTheDocument();

  const { game, onChange } = scene.mock.lastCall?.[0] ?? {};
  if (!game?.current || !onChange) throw new Error("The scene has no game");
  const { current } = game;
  Object.assign(current, { power: 2, bonus: 50, life: 45, hits: 1, lastDamage: 18, distance: 100 });
  act(() => {
    onChange(current);
  });
  expect(screen.getByText("Score").nextElementSibling).toHaveTextContent("60");
  expect(screen.getByRole("meter", { name: "Life" })).toHaveAttribute("aria-valuenow", "45");
  expect(screen.getByText("−18%")).toBeInTheDocument();
  expect(screen.getByText("Power").nextElementSibling).toHaveTextContent("2");

  expect(screen.getByText("Level").nextElementSibling).toHaveTextContent("1");

  Object.assign(current, { bonus: 4000 });
  act(() => {
    onChange(current);
  });
  expect(screen.getByText("Level").nextElementSibling).toHaveTextContent("3");

  Object.assign(current, { life: 0, isOver: true });
  act(() => {
    onChange(current);
  });
  expect(screen.getByRole("status")).toHaveTextContent("Game over");
});

test("says so when the browser cannot show 3D", async () => {
  vi.spyOn(console, "error").mockReturnValue();
  scene.mockImplementation(() => {
    throw new Error("No WebGL");
  });
  renderOnSite(<SkyRunner />);
  fireEvent.click(screen.getByRole("button", { name: "Medium" }));
  fireEvent.click(screen.getByRole("button", { name: "Play" }));
  expect(await screen.findByText(/cannot show 3D/)).toBeInTheDocument();
});
