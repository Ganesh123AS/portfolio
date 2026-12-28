import { Vector3 } from "three";
import { expect, test } from "vitest";

import { createCracks, createGrain, createRockGeometry } from "@/features/sky-game/rock-shape";

test("a rock is uneven, stays close to the size the game rules use and faces outwards", () => {
  const geometry = createRockGeometry();
  const position = geometry.getAttribute("position");
  const normal = geometry.getAttribute("normal");
  const point = new Vector3();
  const facing = new Vector3();
  const sizes: number[] = [];
  let outwards = 0;
  for (let index = 0; index < position.count; index += 1) {
    point.fromBufferAttribute(position, index);
    facing.fromBufferAttribute(normal, index);
    sizes.push(point.length());
    if (facing.dot(point) > 0) outwards += 1;
  }
  expect(Math.max(...sizes)).toBeLessThan(1.2);
  expect(Math.min(...sizes)).toBeGreaterThan(0.5);
  expect(Math.max(...sizes) - Math.min(...sizes)).toBeGreaterThan(0.2);
  expect(outwards).toBe(position.count);
});

test.each([
  ["stone grain", createGrain],
  ["cracks of a black rock", createCracks],
])("the %s has light and dark spots", (_, create) => {
  const { data: pixels } = create().image;
  if (!(pixels instanceof Uint8Array)) throw new Error("The grain has no pixels");
  expect(Math.max(...pixels) - Math.min(...pixels)).toBeGreaterThan(90);
});
