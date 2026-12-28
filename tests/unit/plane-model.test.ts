import type { Object3D } from "three";
import { expect, test } from "vitest";

import { themes } from "@/shared/theme";

import { createPlane } from "@/features/sky-game/plane-model";

function countVisible(object: Object3D): number {
  if (!object.visible) return 0;
  const own = object.type === "Mesh" ? 1 : 0;
  return object.children.reduce((total, child) => total + countVisible(child), own);
}

test("the plane gains parts with its power and is complete at level ten", () => {
  const plane = createPlane(themes.dark);
  const parts = [0, 1, 3, 5, 7, 9, 10].map((power) => {
    plane.upgrade(power);
    return countVisible(plane.group);
  });
  expect(parts).toEqual([...new Set(parts)].sort((first, second) => first - second));
  plane.upgrade(0);
  expect(countVisible(plane.group)).toBe(parts[0]);
  plane.dispose();
});
