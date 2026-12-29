import { BoxGeometry, MeshBasicMaterial, type PerspectiveCamera } from "three";
import { afterEach, describe, expect, test, vi } from "vitest";

import { createStage, type Stage } from "@/shared/three/stage";
import { createSwarmMesh, disposeSwarms } from "@/shared/three/swarm";

const { setPixelRatio, setSize, dispose } = vi.hoisted(() => ({
  setPixelRatio: vi.fn<(ratio: number) => void>(),
  setSize: vi.fn(),
  dispose: vi.fn<() => void>(),
}));

vi.mock("three", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  WebGLRenderer: class {
    render = vi.fn();
    setPixelRatio = setPixelRatio;
    getPixelRatio = (): number => setPixelRatio.mock.lastCall?.[0] ?? 1;
    setSize = setSize;
    dispose = dispose;
  },
}));

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

const isCanvas = (value: object): value is HTMLCanvasElement => "getContext" in value;

const build = (devicePixelRatio: number): Stage => {
  vi.stubGlobal("window", { devicePixelRatio });
  const canvas = { getContext: () => null };
  if (!isCanvas(canvas)) throw new Error("No canvas to draw on");
  return createStage(canvas, {
    sharpest: 1.5,
    sky: "black",
    fog: { near: 1, far: 9 },
    lens: { fieldOfView: 60, farthest: 100 },
    frame: (camera: PerspectiveCamera, aspect) => {
      camera.aspect = aspect;
    },
  });
};

describe("3D stage", () => {
  test("is never sharper than asked and steps down twice at most", () => {
    const stage = build(3);
    for (let step = 0; step < 4; step += 1) stage.lowerQuality();
    expect(setPixelRatio.mock.calls).toEqual([[1.5], [1], [0.75]]);
  });

  test("never steps up on a screen that is already coarse", () => {
    const stage = build(0.9);
    stage.lowerQuality();
    stage.lowerQuality();
    expect(setPixelRatio.mock.calls).toEqual([[0.9], [0.75]]);
  });

  test("fits the picture to its frame and frees the renderer", () => {
    const stage = build(1);
    stage.resize(300, 0);
    expect(setSize).toHaveBeenCalledWith(300, 0, false);
    expect(stage.camera.aspect).toBe(300);
    stage.dispose();
    expect(dispose).toHaveBeenCalledOnce();
  });

  test("makes and frees a swarm of the same shape", () => {
    const geometry = new BoxGeometry();
    const material = new MeshBasicMaterial();
    const freed = [vi.spyOn(geometry, "dispose"), vi.spyOn(material, "dispose")];
    const mesh = createSwarmMesh(geometry, material, 5);
    expect([mesh.count, mesh.frustumCulled]).toEqual([5, false]);
    disposeSwarms([mesh]);
    for (const spy of freed) expect(spy).toHaveBeenCalledOnce();
  });
});
