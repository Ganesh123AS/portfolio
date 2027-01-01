import { type BufferGeometry, Color, Float32BufferAttribute, PlaneGeometry } from "three";

import { battleMap, findHouse, houses, houseSize } from "@/core/games/battle-map";
import { housePaints } from "@/shared/theme";

import { createBox, joinShapes } from "./shapes";

const { halfWidth: wide, halfDepth: deep, height } = houseSize;
const roofRise = 1.9;
const eaves = 0.55;
const slope = Math.hypot(deep + eaves, roofRise);
const tilt = Math.atan2(roofRise, deep + eaves);

export const housePaint = (house: number): string =>
  housePaints[house % housePaints.length] ?? housePaints[0];

export function tint(shape: BufferGeometry, color: Color): BufferGeometry {
  const { count } = shape.getAttribute("position");
  const colors = Array.from({ length: count }, () => color.toArray()).flat();
  return shape.setAttribute("color", new Float32BufferAttribute(colors, 3));
}

export function createWalls(): BufferGeometry {
  return joinShapes(
    battleMap
      .filter(({ kind }) => kind === "wall")
      .map(({ x, z, halfWidth, halfDepth, bottom, top }) =>
        tint(
          createBox(halfWidth * 2, top - bottom, halfDepth * 2).translate(x, (bottom + top) / 2, z),
          new Color(housePaint(findHouse(x, z, 0.5))),
        ),
      ),
  );
}

export function createCrates(): BufferGeometry {
  return joinShapes(
    battleMap
      .filter(({ kind }) => kind === "crate")
      .map(({ x, z, halfWidth, halfDepth, top }) =>
        createBox(halfWidth * 2, top, halfDepth * 2, 1.6).translate(x, top / 2, z),
      ),
  );
}

export function createTimber(): BufferGeometry {
  const crateFrames = battleMap
    .filter(({ kind }) => kind === "crate")
    .flatMap(({ x, z, halfWidth: half, top }) => [
      ...[-1, 1].flatMap((side) =>
        [-1, 1].map((other) =>
          createBox(0.12, top + 0.04, 0.12).translate(x + side * half, top / 2, z + other * half),
        ),
      ),
      ...[-1, 1].flatMap((side) => [
        createBox(half * 2, 0.12, 0.12).translate(x, top, z + side * half),
        createBox(0.12, 0.12, half * 2).translate(x + side * half, top, z),
      ]),
    ]);
  const houseFrames = houses.flatMap(({ x, z }) =>
    [-1, 1].flatMap((side) => [
      createBox(0.14, 2.25, 0.5).translate(x - 1.4, 1.12, z + side * deep),
      createBox(0.14, 2.25, 0.5).translate(x + 1.4, 1.12, z + side * deep),
      createBox(3.1, 0.16, 0.52).translate(x, 2.28, z + side * deep),
      createBox(0.56, 0.1, 3.5).translate(x + side * wide, 1.12, z),
      createBox(0.5, 0.12, 3.5).translate(x + side * wide, 2.28, z),
      createBox(0.1, 1.15, 0.1).translate(x + side * wide, 1.7, z),
      createBox(0.26, height, 0.5).translate(x + side * wide, height / 2, z - deep),
      createBox(0.26, height, 0.5).translate(x + side * wide, height / 2, z + deep),
    ]),
  );
  return joinShapes([...crateFrames, ...houseFrames]);
}

export function createFloors(): BufferGeometry {
  return joinShapes(
    houses.map(({ x, z }) => createBox(wide * 2, 0.06, deep * 2).translate(x, 0.03, z)),
  );
}

export function createRoof(): BufferGeometry {
  const slopes = [-1, 1].map((side) =>
    createBox((wide + eaves) * 2, 0.14, slope)
      .rotateX(side * tilt)
      .translate(0, height + roofRise / 2, (side * (deep + eaves)) / 2),
  );
  return joinShapes([...slopes, createBox((wide + eaves) * 2, 0.16, 0.3).translate(0, 4.95, 0)]);
}

export function createGables(): BufferGeometry {
  const ends = [-1, 1].map((side) => {
    const end = new PlaneGeometry(1, 1).toNonIndexed();
    const x = side * (wide + 0.18);
    const rise = roofRise * (deep / (deep + eaves));
    const points = [
      [x, height, -deep],
      [x, height, deep],
      [x, height + rise, 0],
    ];
    const outside = side > 0 ? [1, 0, 2] : [0, 1, 2];
    const inside = [...outside].reverse();
    const order = [...outside, ...inside];
    const places = order.flatMap((corner) => points[corner] ?? []);
    const tiles = order.flatMap((corner) => [
      (points[corner]?.[2] ?? 0) / 2,
      (points[corner]?.[1] ?? 0) / 2,
    ]);
    end.setAttribute("position", new Float32BufferAttribute(places, 3));
    end.setAttribute("uv", new Float32BufferAttribute(tiles, 2));
    end.computeVertexNormals();
    return end;
  });
  const chimney = createBox(0.8, 2, 0.8)
    .translate(3.4, height + 1.7, 1.6)
    .toNonIndexed();
  return joinShapes([...ends, chimney]);
}
