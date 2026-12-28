import type { Direction } from "@/core/games/games";

const directions: ReadonlyMap<string, Direction> = new Map([
  ["ArrowUp", "up"],
  ["KeyW", "up"],
  ["ArrowDown", "down"],
  ["KeyS", "down"],
  ["ArrowLeft", "left"],
  ["KeyA", "left"],
  ["ArrowRight", "right"],
  ["KeyD", "right"],
]);

export function directionOfKey(event: KeyboardEvent): Direction | undefined {
  if (event.ctrlKey || event.metaKey || event.altKey) return undefined;
  return directions.get(event.code);
}
