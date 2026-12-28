import { act, fireEvent } from "@testing-library/react";
import { vi } from "vitest";

export interface FakeFrames {
  readonly run: (count: number, milliseconds?: number) => void;
}

export function controlFrames(): FakeFrames {
  const waiting = new Map<number, FrameRequestCallback>();
  let nextId = 0;
  let now = 0;
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    nextId += 1;
    waiting.set(nextId, callback);
    return nextId;
  });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => {
    waiting.delete(id);
  });
  return {
    run: (count, milliseconds = 16) => {
      for (let frame = 0; frame < count; frame += 1) {
        now += milliseconds;
        const callbacks = [...waiting.values()];
        waiting.clear();
        act(() => {
          for (const callback of callbacks) callback(now);
        });
      }
    },
  };
}

export function fakeCanvas(): { readonly fill: ReturnType<typeof vi.fn<() => void>> } {
  const fill = vi.fn<() => void>();
  const context = {
    fill,
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    rect: vi.fn(),
    roundRect: vi.fn(),
    arc: vi.fn(),
    scale: vi.fn(),
    drawImage: vi.fn(),
    canvas: { width: 10, height: 10 },
    fillStyle: "",
  };
  Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
    configurable: true,
    value: () => context,
  });
  return { fill };
}

export function endAnimation(element: Element): void {
  const name = "AnimationEvent" in window ? "animationend" : "webkitAnimationEnd";
  fireEvent(element, new Event(name, { bubbles: true }));
}
