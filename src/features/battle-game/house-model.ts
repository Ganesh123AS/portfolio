import { type BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute } from "three";

import { isDesert } from "@/core/games/battle-land";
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
  isDesert(houses[house]?.x ?? 0)
    ? fieldColors.desertWall
    : (housePaints[house % housePaints.length] ?? housePaints[0]);

export function tint(shape: BufferGeometry, color: Color): BufferGeometry {
  const { count } = shape.getAttribute("position");
  const colors = Array.from({ length: count }, () => color.toArray()).flat();
  return shape.setAttribute("color", new Float32BufferAttribute(colors, 3));
}

const isBrick = (house: number): boolean =>
  house % housePaints.length === 0 && !isDesert(houses[house]?.x ?? 0);

export function createWalls(finish: "brick" | "plaster"): BufferGeometry {
  return joinShapes(
    battleMap
      .filter(({ kind }) => kind === "wall")
      .filter(({ x, z }) => isBrick(findHouse(x, z, 0.5)) === (finish === "brick"))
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
  const doorFrames = houses.flatMap(({ x, z }) =>
    [-1, 1].flatMap((side) => [
      createBox(0.14, 2.25, 0.5).translate(x - 1.4, 1.12, z + side * deep),
      createBox(0.14, 2.25, 0.5).translate(x + 1.4, 1.12, z + side * deep),
      createBox(3.1, 0.16, 0.52).translate(x, 2.28, z + side * deep),
    ]),
  );
  return joinShapes([...crateFrames, ...doorFrames]);
}

type Axis = "x" | "z";

interface Face {
  readonly x: number;
  readonly z: number;
  readonly along: Axis;
  readonly out: -1 | 1;
}

function onFace(
  { x, z, along, out }: Face,
  across: number,
  y: number,
  [length, tall, thick]: readonly [number, number, number],
  away = 0,
): BufferGeometry {
  const front = out * (0.2 + away);
  return along === "x"
    ? createBox(length, tall, thick).translate(x + across, y, z + front)
    : createBox(thick, tall, length).translate(x + front, y, z + across);
}

const listFaces = (x: number, z: number): readonly (Face & { readonly half: number })[] =>
  ([-1, 1] as const).flatMap((out) => [
    { x, z: z + out * deep, along: "x" as const, out, half: 1.4 },
    { x: x + out * wide, z, along: "z" as const, out, half: 1.7 },
  ]);

const framed = (face: Face, half: number, base: number): BufferGeometry[] => [
  onFace(face, 0, base + 1.08, [half * 2 + 0.4, 0.14, 0.24], 0.08),
  onFace(face, 0, base + 2.31, [half * 2 + 0.3, 0.16, 0.16], 0.05),
  ...[-half, 0, half].map((across) => onFace(face, across, base + 1.69, [0.1, 1.12, 0.1], 0.02)),
];

const levelsOf = (house: number): readonly number[] =>
  Array.from({ length: countStoreys(house) }, (_, level) => level * height);

export function createTrim(): BufferGeometry {
  return joinShapes(
    houses.flatMap(({ x, z }, house) => {
      const roof = countStoreys(house) * height;
      const windows = levelsOf(house).flatMap((base) =>
        listFaces(x, z).flatMap((face) =>
          base === 0 && face.along === "x" ? [] : framed(face, face.half, base),
        ),
      );
      const bands = [...levelsOf(house).slice(1), roof].flatMap((y) =>
        [-1, 1].flatMap((side) => [
          createBox(wide * 2 + 0.56, 0.16, 0.12).translate(x, y - 0.06, z + side * (deep + 0.22)),
          createBox(0.12, 0.16, deep * 2 + 0.56).translate(x + side * (wide + 0.22), y - 0.06, z),
        ]),
      );
      const coping = [-1, 1].flatMap((side) => [
        createBox(wide * 2 + 0.7, 0.14, 0.6).translate(x, roof + 1.16, z + side * deep),
        createBox(0.6, 0.14, deep * 2 + 0.7).translate(x + side * wide, roof + 1.16, z),
      ]);
      const corners = [-1, 1].flatMap((side) =>
        [-1, 1].map((other) =>
          createBox(0.52, roof + 1.1, 0.52).translate(
            x + side * wide,
            (roof + 1.1) / 2,
            z + other * deep,
          ),
        ),
      );
      return [...windows, ...bands, ...coping, ...corners];
    }),
  );
}

export function createAccents(): BufferGeometry {
  return joinShapes(
    houses.flatMap(({ x, z }, house) => {
      const color = new Color(roofPaints[(house + 1) % roofPaints.length]);
      const shutters = levelsOf(house).flatMap((base) =>
        listFaces(x, z).flatMap((face) =>
          base === 0 && face.along === "x"
            ? []
            : [-1, 1].map((side) =>
                onFace(face, side * (face.half + 0.55), base + 1.68, [0.7, 1.25, 0.08], 0.04),
              ),
        ),
      );
      const canopies = [-1, 1].map((side) =>
        createBox(3.8, 0.14, 1.1).translate(x, 2.55, z + side * (deep + 0.7)),
      );
      return [...shutters, ...canopies].map((shape) => tint(shape, color));
    }),
  );
}

export function createPlinth(): BufferGeometry {
  return joinShapes(
    houses.flatMap(({ x, z }) =>
      [-1, 1].flatMap((side) => [
        createBox(4.6, 0.4, 0.5).translate(x - 3.75, 0.2, z + side * deep),
        createBox(4.6, 0.4, 0.5).translate(x + 3.75, 0.2, z + side * deep),
        createBox(0.5, 0.4, deep * 2).translate(x + side * wide, 0.2, z),
      ]),
    ),
  );
}

export function createTanks(): BufferGeometry {
  return joinShapes(
    houses.flatMap(({ x, z }, house) => {
      const roof = countStoreys(house) * height;
      const [tankX, tankZ] = [x - wide + 1.3, z - deep + 1.3];
      const legs = [-0.5, 0.5].flatMap((across) =>
        [-0.5, 0.5].map((back) =>
          createBox(0.1, 2.2, 0.1).translate(tankX + across, roof + 1.1, tankZ + back),
        ),
      );
      return [
        ...legs,
        new CylinderGeometry(0.75, 0.75, 1.2, 16).translate(tankX, roof + 2.8, tankZ),
        new CylinderGeometry(0.3, 0.3, 0.15, 12).translate(tankX, roof + 3.47, tankZ),
      ];
    }),
  );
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
