import { type BufferGeometry, Color, Float32BufferAttribute } from "three";

import {
  battleMap,
  countStoreys,
  findHouse,
  houses,
  houseSize,
  listStairs,
} from "@/core/games/battle-map";
import { fieldColors, housePaints, roofPaints } from "@/shared/theme";

import { createBox, joinShapes } from "./shapes";

const { halfWidth: wide, halfDepth: deep, height } = houseSize;
const stepsPerFlight = 12;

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
  const houseFrames = houses.flatMap(({ x, z }, house) => {
    const storeys = countStoreys(house);
    const roof = storeys * height;
    const levels = Array.from({ length: storeys }, (_, level) => level * height);
    return [-1, 1].flatMap((side) => [
      createBox(0.14, 2.25, 0.5).translate(x - 1.4, 1.12, z + side * deep),
      createBox(0.14, 2.25, 0.5).translate(x + 1.4, 1.12, z + side * deep),
      createBox(0.26, roof, 0.5).translate(x + side * wide, roof / 2, z - deep),
      createBox(0.26, roof, 0.5).translate(x + side * wide, roof / 2, z + deep),
      createBox(wide * 2, 0.12, 0.52).translate(x, roof + 1.1, z + side * deep),
      createBox(0.52, 0.12, deep * 2).translate(x + side * wide, roof + 1.1, z),
      ...levels.flatMap((base) => [
        createBox(3.1, 0.16, 0.52).translate(x, base + 2.28, z + side * deep),
        createBox(0.56, 0.1, 3.5).translate(x + side * wide, base + 1.12, z),
        createBox(0.5, 0.12, 3.5).translate(x + side * wide, base + 2.28, z),
        createBox(0.1, 1.15, 0.1).translate(x + side * wide, base + 1.7, z),
        ...(base === 0
          ? []
          : [
              createBox(2.9, 0.1, 0.56).translate(x, base + 1.12, z + side * deep),
              createBox(0.1, 1.15, 0.1).translate(x, base + 1.7, z + side * deep),
            ]),
      ]),
    ]);
  });
  return joinShapes([...crateFrames, ...houseFrames]);
}

export function createStairs(): BufferGeometry {
  return joinShapes(
    houses.flatMap((_, house) =>
      listStairs(house).flatMap(({ level, side, x, z, halfWidth, run }) =>
        Array.from({ length: stepsPerFlight }, (__, step) => {
          const length = (run * 2) / stepsPerFlight;
          const top = (level + (step + 1) / stepsPerFlight) * height;
          return createBox(halfWidth * 2, 0.2, length).translate(
            x,
            top - 0.1,
            z + side * ((step + 0.5) * length - run),
          );
        }),
      ),
    ),
  );
}

export function createFloors(): BufferGeometry {
  const wood = new Color(fieldColors.floor);
  const ground = houses.map(({ x, z }) =>
    tint(createBox(wide * 2, 0.06, deep * 2).translate(x, 0.03, z), wood),
  );
  const slabs = battleMap
    .filter(({ kind }) => kind === "floor")
    .map(({ x, z, halfWidth, halfDepth, bottom, top }) => {
      const house = findHouse(x, z, 0.5);
      const isRoof = top === countStoreys(house) * height;
      const color = isRoof ? new Color(roofPaints[house % roofPaints.length]) : wood;
      return tint(
        createBox(halfWidth * 2, top - bottom, halfDepth * 2).translate(x, (bottom + top) / 2, z),
        color,
      );
    });
  return joinShapes([...ground, ...slabs]);
}
