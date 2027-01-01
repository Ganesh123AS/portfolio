import { render } from "@testing-library/react";
import type { InstancedMesh, PerspectiveCamera, Scene } from "three";
import { afterEach, beforeEach, expect, type Mock, test, vi } from "vitest";

import { type BattleGame, readGun, startBattle } from "@/core/games/battle";
import { themes } from "@/shared/theme";
import { controlFrames, type FakeFrames } from "@tests/support/frames";

import type { Controls } from "../use-controls";
import BattleScene from "./battle-scene";

type Resize = (
  entries: readonly { readonly contentRect: { width: number; height: number } }[],
) => void;

const { renderScene, setPixelRatio, setSize, dispose, resized } = vi.hoisted(() => ({
  setSize: vi.fn<(width: number, height: number, style: boolean) => void>(),
  resized: vi.fn<Resize>(),
  renderScene: vi.fn<(scene: Scene, camera: PerspectiveCamera) => void>(),
  setPixelRatio: vi.fn<(ratio: number) => void>(),
  dispose: vi.fn<() => void>(),
}));

vi.mock("three", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  WebGLRenderer: class {
    render = renderScene;
    setPixelRatio = setPixelRatio;
    getPixelRatio = (): number => 1.5;
    setSize = setSize;
    shadowMap = {};
    dispose = dispose;
  },
}));

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(notify: Resize) {
        resized.mockImplementation(notify);
      }
      observe = vi.fn();
      disconnect = vi.fn();
    },
  );
});

afterEach(() => {
  vi.clearAllMocks();
});

interface Match {
  readonly frames: FakeFrames;
  readonly game: { readonly current: BattleGame };
  readonly onChange: Mock<(game: BattleGame) => void>;
  readonly unmount: () => void;
}

const setUp = (isRunning: boolean, input: Partial<Controls> = {}): Match => {
  const frames = controlFrames();
  const game = { current: startBattle(() => 0.4) };
  const onChange = vi.fn<(game: BattleGame) => void>();
  const controls: Controls = {
    held: new Set(),
    stickX: 0,
    stickY: 0,
    lookX: 0,
    lookY: 0,
    mouseFires: false,
    mouseAims: false,
    touchFires: false,
    touchRuns: false,
    isTouch: false,
    wishes: [],
    ...input,
  };
  const { unmount } = render(
    <BattleScene
      game={game}
      controls={{ current: controls }}
      colors={themes.dark}
      isRunning={isRunning}
      onChange={onChange}
    />,
  );
  return { frames, game, onChange, unmount };
};

test("walks, turns and shoots, and the camera follows", () => {
  const { frames, game, onChange, unmount } = setUp(true, {
    held: new Set(["KeyW", "KeyX"]),
    lookX: 0.5,
  });
  const { x, z, yaw } = game.current.player;
  frames.run(30);
  expect(onChange).toHaveBeenCalledTimes(30);
  expect(game.current.player.yaw).toBeCloseTo(yaw - 0.5);
  expect(Math.hypot(game.current.player.x - x, game.current.player.z - z)).toBeGreaterThan(1);
  expect(readGun(game.current).ammo).toBeLessThan(30);

  const [scene, camera] = renderScene.mock.lastCall ?? [];
  expect(camera?.position.x).toBeCloseTo(game.current.camera.x);
  expect(camera?.rotation.y).toBeCloseTo(game.current.player.yaw);
  const swarms = scene?.children.filter(
    (child): child is InstancedMesh => "isInstancedMesh" in child,
  );
  expect(swarms?.filter(({ count }) => count === 51)).toHaveLength(7);
  unmount();
  expect(dispose).toHaveBeenCalledOnce();
});

test("answers the wishes of the player once", () => {
  const { frames, game } = setUp(true, { wishes: ["jump", "scope"] });
  frames.run(2);
  expect(game.current.isAirborne).toBe(true);
  expect(game.current.zoom).toBe(1.6);
});

test("rides the bicycle that waits at the start", () => {
  const { frames, game } = setUp(true, { wishes: ["ride"], held: new Set(["KeyW"]) });
  frames.run(20);
  expect(game.current.riding?.kind).toBe("bicycle");
  expect(game.current.riding?.speed).toBeGreaterThan(0);
});

test("stands still while the game is paused", () => {
  const { frames, game, onChange } = setUp(false, { held: new Set(["KeyW"]) });
  const { x, z } = game.current.player;
  frames.run(10);
  expect([game.current.player.x, game.current.player.z]).toEqual([x, z]);
  expect(onChange).not.toHaveBeenCalled();
});

test("fits its canvas and draws again, even while paused", () => {
  setUp(false);
  resized([{ contentRect: { width: 800, height: 400 } }]);
  expect(setSize).toHaveBeenCalledWith(800, 400, false);
  expect(renderScene).toHaveBeenCalledOnce();
  expect(renderScene.mock.lastCall?.[1].aspect).toBe(2);
});

test("draws the field of the corner map once and copies it afterwards", () => {
  const context = {
    drawImage: vi.fn(),
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
  };
  Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
    configurable: true,
    value: () => context,
  });
  const { frames } = setUp(true);
  frames.run(2);
  const drawnOnce = context.fillRect.mock.calls.length;
  frames.run(60);
  expect(context.drawImage.mock.calls.length).toBeGreaterThan(3);
  expect(context.fillRect.mock.calls).toHaveLength(drawnOnce);
});

test("draws fewer pixels on a slow device", () => {
  const { frames } = setUp(true);
  frames.run(20);
  expect(setPixelRatio).toHaveBeenCalledOnce();
  frames.run(200, 50);
  expect(setPixelRatio.mock.calls.slice(1)).toEqual([[1], [0.75]]);
});
