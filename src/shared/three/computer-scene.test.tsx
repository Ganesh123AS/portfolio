import { create } from "@react-three/test-renderer";
import type { ReactNode } from "react";
import { Group } from "three";
import { expect, test, vi } from "vitest";

import type { SceneCanvasProps } from "./scene-canvas";
import ComputerScene from "./computer-scene";

const { canvas, controls, load } = vi.hoisted(() => ({
  canvas: vi.fn<(props: SceneCanvasProps) => ReactNode>(({ children }) => children),
  controls: vi.fn<(props: object) => null>(() => null),
  load: vi.fn<(path: string) => { scene: Group }>(),
}));

vi.mock("./scene-canvas", () => ({ SceneCanvas: canvas }));
vi.mock("@react-three/drei", () => ({ OrbitControls: controls, useGLTF: load }));

test("shows the lit computer, which can be turned but not zoomed", async () => {
  const model = new Group();
  load.mockReturnValue({ scene: model });
  const onReady = vi.fn<() => void>();
  const scene = await create(<ComputerScene isActive onReady={onReady} />);

  expect(load.mock.calls[0]?.[0]).toBe("/models/computer.glb");
  expect(scene.scene.children.map((child) => child.instance)).toContain(model);
  expect(scene.scene.findAll((node) => node.type.endsWith("Light")).length).toBeGreaterThan(1);
  expect(controls.mock.calls[0]?.[0]).toMatchObject({ enableZoom: false, enablePan: false });
  expect(canvas.mock.calls[0]?.[0]).toMatchObject({ isActive: true, onReady });
});
