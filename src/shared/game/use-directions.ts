import { type PointerEvent, useEffect, useEffectEvent, useRef } from "react";

import type { Direction } from "@/core/games/games";

import { directionOfKey } from "./direction-keys";

const swipeDistance = 24;

export interface SwipeHandlers {
  readonly onPointerDown: (event: PointerEvent) => void;
  readonly onPointerMove: (event: PointerEvent) => void;
}

interface Point {
  readonly x: number;
  readonly y: number;
  readonly isUsed: boolean;
}

export interface DirectionOptions {
  readonly isActive: boolean;
  readonly isRepeatable: boolean;
  readonly onDirection: (direction: Direction) => void;
}

function readSwipe(moveX: number, moveY: number): Direction | undefined {
  if (Math.max(Math.abs(moveX), Math.abs(moveY)) < swipeDistance) return undefined;
  if (Math.abs(moveX) > Math.abs(moveY)) return moveX > 0 ? "right" : "left";
  return moveY > 0 ? "down" : "up";
}

export function useDirections({
  isActive,
  isRepeatable,
  onDirection,
}: DirectionOptions): SwipeHandlers {
  const start = useRef<Point>(null);
  const report = useEffectEvent(onDirection);

  useEffect(() => {
    if (!isActive) return;
    const onKey = (event: KeyboardEvent): void => {
      const direction = directionOfKey(event);
      if (direction === undefined) return;
      event.preventDefault();
      if (!event.repeat) report(direction);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [isActive]);

  return {
    onPointerDown: ({ clientX, clientY }) => {
      start.current = { x: clientX, y: clientY, isUsed: false };
    },
    onPointerMove: ({ clientX, clientY, buttons }) => {
      const from = start.current;
      if (!isActive || buttons === 0 || from === null || from.isUsed) return;
      const direction = readSwipe(clientX - from.x, clientY - from.y);
      if (direction === undefined) return;
      start.current = { x: clientX, y: clientY, isUsed: !isRepeatable };
      onDirection(direction);
    },
  };
}
