import { expect, test } from "vitest";

import { createBox, joinShapes } from "@/features/battle-game/shapes";
import { splitShape } from "@/features/battle-game/split-shape";

test("cuts a large shape into near pieces and loses no corner", () => {
  const places = [-200, 10, 12, 200];
  const shape = joinShapes(places.map((x) => createBox(1, 1, 1).translate(x, 0, 10)));
  const corners = shape.index?.count;
  const pieces = splitShape(shape);
  expect(pieces).toHaveLength(3);
  expect(pieces.reduce((total, { index }) => total + (index?.count ?? 0), 0)).toBe(corners);
  for (const piece of pieces) {
    piece.computeBoundingSphere();
    expect(piece.boundingSphere?.radius).toBeLessThan(5);
    expect(Object.keys(piece.attributes)).toEqual(["position", "normal", "uv"]);
  }
});
