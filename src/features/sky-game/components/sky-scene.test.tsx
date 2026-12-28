import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { expect, test, vi } from "vitest";

import { themes } from "@/shared/theme";

import SkyScene from "./sky-scene";

interface FakeCanvasProps {
  readonly frameloop: string;
  readonly children: ReactNode;
}

vi.mock("@react-three/fiber", () => ({
  Canvas: ({ frameloop, children }: FakeCanvasProps) => <div title={frameloop}>{children}</div>,
}));
vi.mock("./sky-world", () => ({ SkyWorld: () => <p>World</p> }));

test("draws every frame only while the game runs", () => {
  const props = {
    game: { current: null },
    steering: { current: { x: 0, y: 0 } },
    colors: themes.dark,
    onChange: vi.fn(),
  };
  const { rerender } = render(<SkyScene {...props} isRunning />);
  expect(screen.getByTitle("always")).toHaveTextContent("World");
  rerender(<SkyScene {...props} isRunning={false} />);
  expect(screen.getByTitle("demand")).toHaveTextContent("World");
});
