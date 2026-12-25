import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { expect, test, vi } from "vitest";

import { SceneCanvas } from "./scene-canvas";

interface FakeCanvasProps {
  readonly frameloop: string;
  readonly children: ReactNode;
}

vi.mock("@react-three/fiber", () => ({
  Canvas: ({ frameloop, children }: FakeCanvasProps) => (
    <div data-testid="canvas" data-frameloop={frameloop}>
      {children}
    </div>
  ),
}));

test.each([
  [true, "demand"],
  [false, "never"],
])("when active is %s it draws %s", async (isActive, frameloop) => {
  const onReady = vi.fn<() => void>();
  render(
    <SceneCanvas cameraPosition={[0, 0, 5]} fieldOfView={45} isActive={isActive} onReady={onReady}>
      <p>Model</p>
    </SceneCanvas>,
  );
  expect(screen.getByTestId("canvas")).toHaveAttribute("data-frameloop", frameloop);
  expect(screen.getByText("Model")).toBeVisible();
  await vi.waitFor(() => {
    expect(onReady).toHaveBeenCalledOnce();
  });
});
