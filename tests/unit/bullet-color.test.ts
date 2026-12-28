import { expect, test } from "vitest";

import { readBulletColor } from "@/features/sky-game/bullet-color";

test("the bullets change colour in steps as the gun gets stronger", () => {
  expect([1, 3, 4, 6, 7, 9, 10].map(readBulletColor)).toEqual([
    "ink",
    "ink",
    "plateMid",
    "plateMid",
    "panel",
    "panel",
    "stamp",
  ]);
});
