import { render } from "@testing-library/react";
import type { Camera, InstancedMesh, Scene } from "three";
import { afterEach, beforeEach, expect, type Mock, test, vi } from "vitest";

import { type SkyGame, startFlight } from "@/core/games/sky-runner";
import { readLevel } from "@/core/games/sky-levels";
import { themes } from "@/shared/theme";
import { controlFrames, type FakeFrames } from "@tests/support/frames";

import SkyScene from "./sky-scene";

const { renderScene, setPixelRatio, dispose } = vi.hoisted(() => ({
  renderScene: vi.fn<(scene: Scene, camera: Camera) => void>(),
  setPixelRatio: vi.fn<(ratio: number) => void>(),
  dispose: vi.fn<() => void>(),
}));

vi.mock("three", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  WebGLRenderer: class {
    render = renderScene;
    setPixelRatio = setPixelRatio;
    getPixelRatio = (): number => 1.75;
    setSize = vi.fn();
    dispose = dispose;
  },
}));

beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe = vi.fn();
      disconnect = vi.fn();
    },
  );
});

afterEach(() => {
  vi.clearAllMocks();
});

interface Flight {
  readonly frames: FakeFrames;
  readonly game: { readonly current: SkyGame };
  readonly onChange: Mock<(game: SkyGame) => void>;
  readonly unmount: () => void;
}

const setUp = (isRunning: boolean, x = 0): Flight => {
  const frames = controlFrames();
  const game = { current: startFlight(() => 0.9) };
  const onChange = vi.fn<(game: SkyGame) => void>();
  const { unmount } = render(
    <SkyScene
      game={game}
      steering={{ current: { x, y: 0 } }}
      colors={themes.dark}
      isRunning={isRunning}
      onChange={onChange}
    />,
  );
  return { frames, game, onChange, unmount };
};

test("moves the ship with the keys and the rocks with the flight", () => {
  const { frames, game, onChange, unmount } = setUp(true, -1);
  const before = game.current.rocks.z[0] ?? 0;
  frames.run(30);
  expect(onChange).toHaveBeenCalledTimes(30);
  expect(game.current.shipX).toBeLessThan(-1);
  expect(game.current.rocks.z[0]).toBeGreaterThan(before);

  const scene = renderScene.mock.lastCall?.[0];
  const ship = scene?.children.find((child) => child.type === "Group");
  expect(ship?.position.x).toBeCloseTo(game.current.shipX);
  const swarms = scene?.children.filter(
    (child): child is InstancedMesh => "isInstancedMesh" in child,
  );
  expect(swarms?.map(({ count }) => count)).toEqual([34, readLevel(0).rocks, 0, 11, 0, 0]);
  unmount();
  expect(dispose).toHaveBeenCalledOnce();
});

test("stands still while the game is paused", () => {
  const { frames, game, onChange } = setUp(false, 1);
  frames.run(10);
  expect(game.current.distance).toBe(0);
  expect(onChange).not.toHaveBeenCalled();
});

test("draws fewer pixels on a slow device", () => {
  const { frames } = setUp(true);
  frames.run(20);
  expect(setPixelRatio).toHaveBeenCalledOnce();
  frames.run(200, 50);
  expect(setPixelRatio.mock.calls.slice(1)).toEqual([[1], [0.75]]);
});
