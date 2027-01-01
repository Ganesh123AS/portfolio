import { type RefObject, useCallback, useEffect, useEffectEvent, useRef } from "react";

export type Wish =
  | "reload"
  | "switch"
  | "first"
  | "second"
  | "take"
  | "ride"
  | "scope"
  | "closer"
  | "wider"
  | "medkit"
  | "drink"
  | "jump";

export interface Controls {
  readonly held: Set<string>;
  stickX: number;
  stickY: number;
  lookX: number;
  lookY: number;
  mouseFires: boolean;
  mouseAims: boolean;
  touchFires: boolean;
  touchRuns: boolean;
  isTouch: boolean;
  wishes: readonly Wish[];
}

export interface Look {
  readonly x: number;
  readonly y: number;
}

const mouseTurn = 0.0023;
const touchTurn = 0.0055;
const longestMove = 160;
const stickReach = 46;
const stickSide = 0.42;
const usedKeys = new Set([
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
  "KeyX",
  "KeyP",
  "ShiftLeft",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
]);

const wishKeys: ReadonlyMap<string, Wish> = new Map([
  ["KeyR", "reload"],
  ["KeyQ", "switch"],
  ["Digit1", "first"],
  ["Digit2", "second"],
  ["KeyF", "take"],
  ["KeyE", "ride"],
  ["Space", "jump"],
  ["Digit3", "medkit"],
  ["Digit4", "drink"],
  ["KeyO", "scope"],
  ["KeyZ", "scope"],
]);

const createControls = (): Controls => ({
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
});

const limit = (value: number, most: number): number => Math.min(most, Math.max(-most, value));

export function takeLook(controls: Controls): Look {
  const look = { x: controls.lookX, y: controls.lookY };
  controls.lookX = 0;
  controls.lookY = 0;
  return look;
}

export function takeWishes(controls: Controls): readonly Wish[] {
  const { wishes } = controls;
  if (wishes.length > 0) controls.wishes = [];
  return wishes;
}

export function readAxis({ held }: Controls, more: string, less: string): number {
  return Number(held.has(more)) - Number(held.has(less));
}

async function lockMouse(board: HTMLElement): Promise<void> {
  if (!("requestPointerLock" in board) || document.pointerLockElement === board) return;
  try {
    await board.requestPointerLock();
  } catch {
    board.focus({ preventScroll: true });
  }
}

interface Finger {
  readonly id: number;
  readonly startX: number;
  readonly startY: number;
  x: number;
  y: number;
}

const startFinger = ({ pointerId, clientX, clientY }: PointerEvent): Finger => ({
  id: pointerId,
  startX: clientX,
  startY: clientY,
  x: clientX,
  y: clientY,
});

export interface ControlPanel {
  readonly controls: RefObject<Controls>;
  readonly fire: (isFiring: boolean) => void;
  readonly run: (isRunning: boolean) => void;
  readonly ask: (wish: Wish) => void;
}

export function useControls(
  isActive: boolean,
  board: RefObject<HTMLElement | null>,
  onLeave: () => void,
): ControlPanel {
  const controls = useRef<Controls>(createControls());
  const leave = useEffectEvent(onLeave);

  useEffect(() => {
    const element = board.current;
    if (!isActive || element === null) return;
    const state = createControls();
    controls.current = state;
    const listening = new AbortController();
    const { signal } = listening;
    let moving: Finger | undefined;
    let looking: Finger | undefined;
    let wasLocked = false;

    const isOnButton = ({ target }: Event): boolean =>
      target instanceof Element && target.closest("button") !== null;
    const readMouse = (event: PointerEvent): void => {
      const { buttons } = event;
      state.mouseFires = (buttons & 1) === 1 && !isOnButton(event);
      state.mouseAims = (buttons & 2) === 2;
    };
    const press = (event: PointerEvent): void => {
      state.isTouch = event.pointerType === "touch";
      if (!state.isTouch) {
        readMouse(event);
        if (!isOnButton(event)) void lockMouse(element);
        return;
      }
      const { left, width } = element.getBoundingClientRect();
      if (event.clientX - left < width * stickSide) moving ??= startFinger(event);
      else looking ??= startFinger(event);
    };
    const move = (event: PointerEvent): void => {
      if (event.pointerType !== "touch") {
        readMouse(event);
        state.lookX += limit(event.movementX, longestMove) * mouseTurn;
        state.lookY += limit(event.movementY, longestMove) * mouseTurn;
      } else if (event.pointerId === moving?.id) {
        state.stickX = limit((event.clientX - moving.startX) / stickReach, 1);
        state.stickY = limit((moving.startY - event.clientY) / stickReach, 1);
      } else if (event.pointerId === looking?.id) {
        state.lookX += (event.clientX - looking.x) * touchTurn;
        state.lookY += (event.clientY - looking.y) * touchTurn;
        looking.x = event.clientX;
        looking.y = event.clientY;
      }
    };
    const release = (event: PointerEvent): void => {
      if (event.pointerType !== "touch") {
        readMouse(event);
      } else if (event.pointerId === moving?.id) {
        moving = undefined;
        state.stickX = 0;
        state.stickY = 0;
      } else if (event.pointerId === looking?.id) {
        looking = undefined;
      }
    };
    const pressKey = (event: KeyboardEvent): void => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const wish = wishKeys.get(event.code);
      if (wish === undefined && !usedKeys.has(event.code)) return;
      event.preventDefault();
      if (wish === undefined) state.held.add(event.code);
      else if (!event.repeat) state.wishes = [...state.wishes, wish];
    };
    const releaseKey = ({ code }: KeyboardEvent): void => {
      state.held.delete(code);
    };
    const releaseAll = (): void => {
      state.held.clear();
      state.mouseFires = false;
      state.mouseAims = false;
      state.touchFires = false;
      state.touchRuns = false;
    };
    const watchLock = (): void => {
      const isLocked = document.pointerLockElement === element;
      if (wasLocked && !isLocked) leave();
      wasLocked = isLocked;
    };

    element.addEventListener("pointerdown", press, { signal });
    element.addEventListener("pointermove", move, { signal });
    element.addEventListener(
      "contextmenu",
      (event) => {
        event.preventDefault();
      },
      { signal },
    );
    element.addEventListener(
      "wheel",
      (event) => {
        event.preventDefault();
        if (event.deltaY !== 0) {
          state.wishes = [...state.wishes, event.deltaY < 0 ? "closer" : "wider"];
        }
      },
      { signal, passive: false },
    );
    window.addEventListener("pointerup", release, { signal });
    window.addEventListener("pointercancel", release, { signal });
    window.addEventListener("keydown", pressKey, { signal });
    window.addEventListener("keyup", releaseKey, { signal });
    window.addEventListener("blur", releaseAll, { signal });
    document.addEventListener("pointerlockchange", watchLock, { signal });
    document.addEventListener(
      "fullscreenchange",
      () => {
        if (document.fullscreenElement !== null && !state.isTouch) void lockMouse(element);
      },
      { signal },
    );
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) void lockMouse(element);

    return () => {
      listening.abort();
      controls.current = createControls();
      if (document.pointerLockElement === element) document.exitPointerLock();
    };
  }, [isActive, board]);

  const fire = useCallback((isFiring: boolean): void => {
    controls.current.touchFires = isFiring;
  }, []);
  const run = useCallback((isRunning: boolean): void => {
    controls.current.touchRuns = isRunning;
  }, []);
  const ask = useCallback((wish: Wish): void => {
    controls.current.wishes = [...controls.current.wishes, wish];
  }, []);

  return { controls, fire, run, ask };
}
