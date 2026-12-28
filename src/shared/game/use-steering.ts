import { type RefObject, useEffect, useRef } from "react";

import type { Direction } from "@/core/games/games";

import { directionOfKey } from "./direction-keys";

export interface Steering {
  readonly x: number;
  readonly y: number;
}

const still: Steering = { x: 0, y: 0 };

export function useSteering(isActive: boolean): RefObject<Steering> {
  const steering = useRef<Steering>(still);

  useEffect(() => {
    if (!isActive) return;
    const held = new Set<Direction>();
    const update = (): void => {
      steering.current = {
        x: Number(held.has("right")) - Number(held.has("left")),
        y: Number(held.has("up")) - Number(held.has("down")),
      };
    };
    const press = (event: KeyboardEvent): void => {
      const direction = directionOfKey(event);
      if (direction === undefined) return;
      event.preventDefault();
      held.add(direction);
      update();
    };
    const release = (event: KeyboardEvent): void => {
      const direction = directionOfKey(event);
      if (direction === undefined) return;
      held.delete(direction);
      update();
    };
    const releaseAll = (): void => {
      held.clear();
      update();
    };
    window.addEventListener("keydown", press);
    window.addEventListener("keyup", release);
    window.addEventListener("blur", releaseAll);
    return () => {
      window.removeEventListener("keydown", press);
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", releaseAll);
      steering.current = still;
    };
  }, [isActive]);

  return steering;
}
