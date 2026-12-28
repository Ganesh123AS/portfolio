import { screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { controlFrames, fakeCanvas } from "@tests/support/frames";
import { renderOnSite } from "@tests/support/render-on-site";

import { GameCanvas } from "./game-canvas";

test("paints once while still and runs only while the game is on", () => {
  fakeCanvas();
  const frames = controlFrames();
  const onStep = vi.fn<(seconds: number) => boolean>(() => true);
  const onDraw = vi.fn();
  renderOnSite(
    <GameCanvas
      width={100}
      height={50}
      label="A field"
      isRunning={false}
      onStep={onStep}
      onDraw={onDraw}
    />,
  );
  frames.run(3);
  expect(screen.getByRole("img", { name: "A field" })).toBeVisible();
  expect(onDraw).toHaveBeenCalled();
  expect(onStep).not.toHaveBeenCalled();
});

test("never reports a frame longer than a twentieth of a second", () => {
  fakeCanvas();
  const frames = controlFrames();
  const onStep = vi.fn<(seconds: number) => boolean>(() => true);
  const { unmount } = renderOnSite(
    <GameCanvas width={9} height={9} label="A field" isRunning onStep={onStep} onDraw={vi.fn()} />,
  );
  frames.run(1);
  frames.run(1, 16);
  frames.run(1, 9000);
  expect(onStep.mock.calls.map(([seconds]) => seconds)).toEqual([0, 0.016, 0.05]);
  unmount();
  frames.run(2);
  expect(onStep).toHaveBeenCalledTimes(3);
});

test("does not paint again when nothing has moved", () => {
  fakeCanvas();
  const frames = controlFrames();
  const onDraw = vi.fn();
  renderOnSite(
    <GameCanvas
      width={9}
      height={9}
      label="A field"
      isRunning
      onStep={() => false}
      onDraw={onDraw}
    />,
  );
  const painted = onDraw.mock.calls.length;
  frames.run(10);
  expect(onDraw).toHaveBeenCalledTimes(painted);
});
