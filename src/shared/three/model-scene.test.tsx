import { render, waitFor } from "@testing-library/react";
import { type Camera, Group, Mesh, MeshBasicMaterial, type Scene, Texture } from "three";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { controlFrames } from "@tests/support/frames";

import { ErrorBoundary } from "../ui/error-boundary";
import ModelScene from "./model-scene";

const { draw, upload, dispose, load } = vi.hoisted(() => ({
  draw: vi.fn<(scene: Scene, camera: Camera) => void>(),
  upload: vi.fn<() => void>(),
  dispose: vi.fn<() => void>(),
  load: vi.fn<(file: string) => Promise<{ scene: Group }>>(),
}));

vi.mock("three", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  WebGLRenderer: class {
    render = draw;
    initTexture = upload;
    compileAsync = vi.fn(() => Promise.resolve());
    setPixelRatio = vi.fn();
    setSize = vi.fn();
    dispose = dispose;
  },
}));
vi.mock("three/examples/jsm/loaders/GLTFLoader.js", () => ({
  GLTFLoader: class {
    loadAsync = load;
    setMeshoptDecoder = (): this => this;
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

const createModel = (): Group =>
  new Group().add(new Mesh(undefined, new MeshBasicMaterial({ map: new Texture() })));

test("draws the computer once and then waits until somebody turns it", async () => {
  const frames = controlFrames();
  const model = createModel();
  load.mockResolvedValue({ scene: model });
  const onReady = vi.fn<() => void>();
  const { unmount } = render(<ModelScene model="computer" isActive onReady={onReady} />);
  await waitFor(() => {
    expect(onReady).toHaveBeenCalledOnce();
  });
  expect(load).toHaveBeenCalledWith("/models/computer.glb");
  expect(upload).toHaveBeenCalledOnce();
  expect(draw.mock.lastCall?.[0].children).toContain(model);
  frames.run(3);
  const drawn = draw.mock.calls.length;
  frames.run(30);
  expect(draw).toHaveBeenCalledTimes(drawn);
  unmount();
  expect(dispose).toHaveBeenCalledOnce();
});

test("turns the earth at half the frames, and only while it is in view", async () => {
  const frames = controlFrames();
  load.mockResolvedValue({ scene: createModel() });
  const onReady = vi.fn<() => void>();
  const { rerender } = render(<ModelScene model="earth" isActive onReady={onReady} />);
  await waitFor(() => {
    expect(onReady).toHaveBeenCalledOnce();
  });
  frames.run(4);
  draw.mockClear();
  frames.run(60);
  expect(draw.mock.calls.length).toBeGreaterThan(20);
  expect(draw.mock.calls.length).toBeLessThan(35);

  rerender(<ModelScene model="earth" isActive={false} onReady={onReady} />);
  draw.mockClear();
  frames.run(30);
  expect(draw).not.toHaveBeenCalled();
});

test("a model that does not load leaves the still image alone", async () => {
  vi.spyOn(console, "error").mockReturnValue();
  load.mockRejectedValue(new Error("Offline"));
  const { container } = render(
    <ErrorBoundary fallback={null}>
      <ModelScene model="earth" isActive onReady={vi.fn()} />
    </ErrorBoundary>,
  );
  await waitFor(() => {
    expect(container).toBeEmptyDOMElement();
  });
});
