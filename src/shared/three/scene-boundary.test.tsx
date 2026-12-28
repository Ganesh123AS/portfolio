import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { SceneBoundary } from "./scene-boundary";

const BrokenScene = (): never => {
  throw new Error("No WebGL");
};

test("shows the scene when it works", () => {
  render(
    <SceneBoundary>
      <p>Scene</p>
    </SceneBoundary>,
  );
  expect(screen.getByText("Scene")).toBeVisible();
});

test("a broken scene disappears and leaves the rest of the page", () => {
  vi.spyOn(console, "error").mockReturnValue();
  render(
    <>
      <p>Still image</p>
      <SceneBoundary>
        <BrokenScene />
      </SceneBoundary>
    </>,
  );
  expect(screen.getByText("Still image")).toBeVisible();
});

test("can say what is wrong instead", () => {
  vi.spyOn(console, "error").mockReturnValue();
  render(
    <SceneBoundary fallback={<p>No 3D here</p>}>
      <BrokenScene />
    </SceneBoundary>,
  );
  expect(screen.getByText("No 3D here")).toBeVisible();
});
