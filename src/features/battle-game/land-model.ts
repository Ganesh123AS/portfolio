import {
  type BufferGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  PlaneGeometry,
  SphereGeometry,
} from "three";

import { bridges, river } from "@/core/games/battle-land";
import { battleMap, mapSize } from "@/core/games/battle-map";
import { pavementHalf } from "@/core/games/battle-roads";

import { createBox, joinShapes } from "./shapes";

const around = 90;
const tile = 6;
const postGap = 3;

const lay = (from: number, to: number): BufferGeometry => {
  const plane = new PlaneGeometry(to - from, (mapSize.halfZ + around) * 2);
  const tiles = plane.getAttribute("uv");
  const places = plane.getAttribute("position");
  for (let corner = 0; corner < places.count; corner += 1) {
    tiles.setXY(corner, places.getX(corner) / tile, places.getY(corner) / tile);
  }
  return plane.rotateX(-Math.PI / 2).translate((from + to) / 2, 0, 0);
};

export const createGrass = (): BufferGeometry => lay(-mapSize.halfX - around, river.from);

export const createWater = (): BufferGeometry => lay(river.from, river.to);

export const createSand = (): BufferGeometry => lay(river.to, mapSize.halfX + around);

export function createBridges(): BufferGeometry {
  const length = river.to - river.from + 2;
  const middle = (river.from + river.to) / 2;
  const posts = Math.floor(length / postGap);
  return joinShapes(
    bridges.flatMap((at) =>
      [-1, 1].flatMap((side) => {
        const z = at + side * (pavementHalf + 0.15);
        return [
          createBox(length, 0.5, 0.3).translate(middle, 0, z),
          createBox(length, 0.14, 0.2).translate(middle, 1.05, z),
          createBox(length, 0.08, 0.1).translate(middle, 0.65, z),
          ...Array.from({ length: posts + 1 }, (_, index) =>
            createBox(0.2, 1.1, 0.2).translate(middle - length / 2 + index * postGap, 0.55, z),
          ),
        ];
      }),
    ),
  );
}

export function createCacti(): BufferGeometry {
  return joinShapes(
    battleMap
      .filter(({ kind }) => kind === "cactus")
      .flatMap(({ x, z, top }, index) => {
        const side = index % 2 === 0 ? 1 : -1;
        const arm = (away: number, from: number, tall: number): BufferGeometry[] => [
          new CylinderGeometry(0.13, 0.13, Math.abs(away), 8)
            .rotateZ(Math.PI / 2)
            .translate(x + away / 2, from, z),
          new CylinderGeometry(0.13, 0.14, tall, 8).translate(x + away, from + tall / 2, z),
          new SphereGeometry(0.13, 8, 6).translate(x + away, from + tall, z),
        ];
        return [
          new CylinderGeometry(0.24, 0.28, top, 10).translate(x, top / 2, z),
          new SphereGeometry(0.24, 10, 6).translate(x, top, z),
          ...arm(side * 0.7, top * 0.45, 0.9),
          ...arm(side * -0.6, top * 0.6, 0.6),
        ];
      }),
  );
}

export function createRocks(): BufferGeometry {
  return joinShapes(
    battleMap
      .filter(({ kind }) => kind === "rock")
      .map(({ x, z, halfWidth, top }, index) =>
        new DodecahedronGeometry(1, 1)
          .rotateY(index * 1.3)
          .scale(halfWidth * 1.25, top, halfWidth * 1.25)
          .translate(x, 0, z),
      ),
  );
}
