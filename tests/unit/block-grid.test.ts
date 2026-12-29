import { describe, expect, test } from "vitest";

import {
  battleMap,
  canSee,
  castRay,
  mapSize,
  type Point,
  reachBlock,
} from "@/core/games/battle-map";

function repeatable(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

const slow = (from: Point, way: Point, farthest: number): number =>
  battleMap.reduce((nearest, block) => Math.min(nearest, reachBlock(block, from, way)), farthest);

const random = repeatable(97);
const between = (half: number): number => (random() * 2 - 1) * half;
const anywhere = (): Point => ({
  x: between(mapSize.halfX + 12),
  y: random() * 4,
  z: between(mapSize.halfZ + 12),
});

const onAnEdge = (index: number): Point => {
  const block = battleMap[index % battleMap.length];
  return { x: (block?.x ?? 0) + (block?.halfWidth ?? 0), y: 1, z: -mapSize.halfZ - 9 };
};

describe("block grid", () => {
  test("a ray stops where checking every block says it does", () => {
    for (let index = 0; index < 6000; index += 1) {
      const from = index % 5 === 0 ? onAnEdge(index) : anywhere();
      const way: Point = {
        x: index % 5 === 0 || index % 11 === 0 ? 0 : between(1),
        y: index % 3 === 0 ? 0 : between(0.3),
        z: index % 13 === 0 ? 0 : between(1),
      };
      const ground = way.y < 0 ? Math.min(220, -from.y / way.y) : 220;
      expect(castRay(from, way, 220)).toBe(slow(from, way, ground));
    }
  });

  test("sight is blocked exactly when some block is in the way", () => {
    for (let index = 0; index < 4000; index += 1) {
      const from = anywhere();
      const to = anywhere();
      const line = { x: to.x - from.x, y: to.y - from.y, z: to.z - from.z };
      expect(canSee(from, to)).toBe(slow(from, line, 1) >= 1);
    }
  });
});
