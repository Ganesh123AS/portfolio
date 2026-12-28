import { create } from "@react-three/test-renderer";
import { InstancedMesh } from "three";
import { expect, test, vi } from "vitest";

import { type SkyGame, startFlight } from "@/core/games/sky-runner";
import { themes } from "@/shared/theme";

import { SkyWorld } from "./sky-world";

test("moves the ship with the keys and the rocks with the flight", async () => {
  const game = { current: startFlight(() => 0.9) };
  const onChange = vi.fn<(game: SkyGame) => void>();
  const world = await create(
    <SkyWorld
      game={game}
      steering={{ current: { x: -1, y: 0 } }}
      colors={themes.dark}
      isRunning
      onChange={onChange}
    />,
  );
  const rocksBefore = game.current.rocks.z[0] ?? 0;
  await world.advanceFrames(30, 1 / 60);

  expect(onChange).toHaveBeenCalled();
  expect(game.current.shipX).toBeLessThan(-1);
  expect(game.current.rocks.z[0]).toBeGreaterThan(rocksBefore);
  const ship = world.scene.children.find((child) => child.type === "Group");
  expect(ship?.instance.position.x).toBeCloseTo(game.current.shipX);
  expect(
    world.scene.children.filter(({ instance }) => instance instanceof InstancedMesh),
  ).toHaveLength(3);
});

test("stands still while the game is paused", async () => {
  const game = { current: startFlight(() => 0.9) };
  const onChange = vi.fn<(game: SkyGame) => void>();
  const world = await create(
    <SkyWorld
      game={game}
      steering={{ current: { x: 1, y: 1 } }}
      colors={themes.dark}
      isRunning={false}
      onChange={onChange}
    />,
  );
  await world.advanceFrames(10, 1 / 60);
  expect(game.current.distance).toBe(0);
  expect(onChange).not.toHaveBeenCalled();
});
