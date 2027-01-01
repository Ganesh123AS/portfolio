import {
  type BufferGeometry,
  CylinderGeometry,
  type DataTexture,
  DoubleSide,
  InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshStandardMaterial,
  type Object3D,
  Vector3,
} from "three";

import { battleMap, type Block, mapSize } from "@/core/games/battle-map";
import type { Zone } from "@/core/games/battle-zone";
import { fieldColors, type ThemeColors } from "@/shared/theme";

import {
  createAccents,
  createCrates,
  createFloors,
  createGrilles,
  createPipes,
  createPlinth,
  createRoofs,
  createStairs,
  createTanks,
  createTimber,
  createTrim,
  createWalls,
} from "./house-model";
import {
  createBridges,
  createCacti,
  createGrass,
  createRocks,
  createSand,
  createWater,
} from "./land-model";
import {
  createAsphalt,
  createLampLights,
  createLampPosts,
  createMarks,
  createPavement,
} from "./road-model";
import { createBox, joinShapes } from "./shapes";
import { findCell, splitShape } from "./split-shape";
import { createSurface } from "./surfaces";
import { createLeaves, createNeedles, createPineTrunk, createTrunk } from "./tree-model";

const zoneHeight = 16;
const fenceRoom = 0.8;
const fenceStep = 4;
const waterDrift = 0.0012;

function createFence(): BufferGeometry {
  const [endX, endZ] = [mapSize.halfX + fenceRoom, mapSize.halfZ + fenceRoom];
  const posts: BufferGeometry[] = [];
  for (let x = -endX; x <= endX; x += fenceStep) {
    for (const z of [-endZ, endZ]) posts.push(createBox(0.16, 1.4, 0.16).translate(x, 0.7, z));
  }
  for (let z = -endZ; z <= endZ; z += fenceStep) {
    for (const x of [-endX, endX]) posts.push(createBox(0.16, 1.4, 0.16).translate(x, 0.7, z));
  }
  const rails = [0.55, 1.1].flatMap((y) =>
    [-1, 1].flatMap((side) => [
      createBox(endX * 2, 0.12, 0.07).translate(0, y, side * endZ),
      createBox(0.07, 0.12, endZ * 2).translate(side * endX, y, 0),
    ]),
  );
  return joinShapes([...posts, ...rails]);
}

export interface Field {
  readonly parts: readonly Object3D[];
  readonly showZone: (zone: Zone) => void;
  readonly dispose: () => void;
}

export function createField(colors: ThemeColors): Field {
  const matrix = new Matrix4();
  const scale = new Vector3();
  const surfaces = {
    brick: createSurface("brick"),
    plank: createSurface("plank"),
    grass: createSurface("grass"),
    sand: createSurface("sand"),
    water: createSurface("water"),
    bark: createSurface("bark"),
    leaf: createSurface("leaf"),
    asphalt: createSurface("asphalt"),
    plaster: createSurface("plaster"),
    concrete: createSurface("concrete"),
  };
  surfaces.bark.repeat.set(2, 1);
  surfaces.leaf.repeat.set(3, 2);

  const water = new Mesh(
    createWater(),
    new MeshLambertMaterial({ color: fieldColors.water, map: surfaces.water }),
  );
  const ground = [
    new Mesh(
      createGrass(),
      new MeshLambertMaterial({ color: fieldColors.grass, map: surfaces.grass }),
    ),
    new Mesh(
      createSand(),
      new MeshLambertMaterial({ color: fieldColors.sand, map: surfaces.sand }),
    ),
    water,
  ];
  const timber = new MeshLambertMaterial({ color: fieldColors.timber, map: surfaces.plank });
  const face = (map: DataTexture, bumpScale: number): MeshStandardMaterial =>
    new MeshStandardMaterial({ map, bumpMap: map, bumpScale, roughness: 0.94, vertexColors: true });
  const bark = new MeshLambertMaterial({ color: fieldColors.bark, map: surfaces.bark });
  const roadParts = [
    new Mesh(
      createPavement(),
      new MeshLambertMaterial({ color: fieldColors.pavement, map: surfaces.asphalt }),
    ),
    new Mesh(
      createAsphalt(),
      new MeshLambertMaterial({ color: fieldColors.asphalt, map: surfaces.asphalt }),
    ),
    new Mesh(createMarks(), new MeshLambertMaterial({ color: fieldColors.marks })),
  ];
  const flat = [...ground, ...roadParts];
  const lights = new Mesh(
    createLampLights(),
    new MeshBasicMaterial({ color: fieldColors.lampLight }),
  );
  const stone = new MeshLambertMaterial({ color: fieldColors.stone, map: surfaces.concrete });
  const standing: readonly (readonly [BufferGeometry, Material])[] = [
    [createLampPosts(), new MeshLambertMaterial({ color: fieldColors.post })],
    [createWalls("brick"), face(surfaces.brick, -2.5)],
    [createWalls("plaster"), face(surfaces.plaster, 1.2)],
    [createTrim(), new MeshLambertMaterial({ color: fieldColors.trim, map: surfaces.plaster })],
    [createAccents(), new MeshLambertMaterial({ vertexColors: true })],
    [createPlinth(), stone],
    [createPipes(), new MeshStandardMaterial({ color: fieldColors.chrome, roughness: 0.6 })],
    [createGrilles(), new MeshLambertMaterial({ color: fieldColors.post })],
    [createTanks(), new MeshStandardMaterial({ color: fieldColors.tyre, roughness: 0.5 })],
    [createTimber(), timber],
    [createFence(), timber],
    [createCrates(), new MeshLambertMaterial({ color: fieldColors.crate, map: surfaces.plank })],
    [createFloors(), new MeshLambertMaterial({ map: surfaces.plank, vertexColors: true })],
    [
      createRoofs(),
      new MeshLambertMaterial({ color: fieldColors.roofing, map: surfaces.concrete }),
    ],
    [createStairs(), timber],
    [createBridges(), stone],
    [createCacti(), new MeshLambertMaterial({ color: fieldColors.cactus })],
    [createRocks(), new MeshLambertMaterial({ color: fieldColors.rock, flatShading: true })],
  ];
  const still = standing.flatMap(([shape, material]) =>
    splitShape(shape).map((piece) => new Mesh(piece, material)),
  );

  const plant = (
    kind: "tree" | "pine",
    trunk: BufferGeometry,
    crown: BufferGeometry,
    color: string,
  ): readonly InstancedMesh[] => {
    const leaves = new MeshLambertMaterial({ color, map: surfaces.leaf, vertexColors: true });
    const groves = new Map<string, Block[]>();
    for (const block of battleMap) {
      if (block.kind !== kind) continue;
      const name = findCell(block.x, block.z);
      groves.set(name, [...(groves.get(name) ?? []), block]);
    }
    return [...groves.values()].flatMap((places) => {
      const trunks = new InstancedMesh(trunk, bark, places.length);
      const crowns = new InstancedMesh(crown, leaves, places.length);
      places.forEach(({ x, z }, index) => {
        const size = 0.92 + ((index * 37) % 10) * 0.035;
        matrix
          .makeRotationY(index * 1.7)
          .scale(scale.set(1, size, 1))
          .setPosition(x, 0, z);
        trunks.setMatrixAt(index, matrix);
        crowns.setMatrixAt(index, matrix.scale(scale.set(size, 1, size)));
      });
      return [trunks, crowns];
    });
  };
  const trees = [
    ...plant("tree", createTrunk(), createLeaves(), fieldColors.leaf),
    ...plant("pine", createPineTrunk(), createNeedles(), fieldColors.pine),
  ];

  const wall = new Mesh(
    new CylinderGeometry(1, 1, zoneHeight, 96, 1, true).translate(0, zoneHeight / 2, 0),
    new MeshBasicMaterial({
      color: colors.panel,
      transparent: true,
      opacity: 0.28,
      side: DoubleSide,
      depthWrite: false,
      fog: false,
    }),
  );

  const solid = [...still, ...trees];
  for (const mesh of flat) {
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
  }
  for (const mesh of solid) {
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    mesh.matrixAutoUpdate = false;
  }

  return {
    parts: [...flat, ...solid, lights, wall],
    showZone: ({ x, z, radius }) => {
      wall.position.set(x, 0, z);
      wall.scale.set(radius, 1, radius);
      surfaces.water.offset.y = (surfaces.water.offset.y + waterDrift) % 1;
    },
    dispose: () => {
      for (const mesh of trees) mesh.dispose();
      for (const mesh of [...flat, ...solid, lights, wall]) {
        mesh.geometry.dispose();
        for (const material of [mesh.material].flat()) material.dispose();
      }
      for (const surface of Object.values(surfaces)) surface.dispose();
    },
  };
}
