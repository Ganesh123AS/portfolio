import {
  type BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  type Object3D,
  PlaneGeometry,
  Vector3,
} from "three";

import { battleMap, findHouse, houses, mapSize } from "@/core/games/battle-map";
import type { Zone } from "@/core/games/battle-zone";
import { fieldColors, roofPaints, type ThemeColors } from "@/shared/theme";

import {
  createCrates,
  createFloors,
  createGables,
  createRoof,
  createTimber,
  createWalls,
  housePaint,
} from "./house-model";
import {
  createAsphalt,
  createLampLights,
  createLampPosts,
  createMarks,
  createPavement,
} from "./road-model";
import { createBox, joinShapes } from "./shapes";
import { createSurface } from "./surfaces";
import { createLeaves, createNeedles, createPineTrunk, createTrunk } from "./tree-model";

const zoneHeight = 16;
const fenceRoom = 0.8;
const fenceStep = 4;
const groundRoom = 90;
const underRoof = 0.7;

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
  readonly openRoof: (x: number, z: number) => void;
  readonly dispose: () => void;
}

export function createField(colors: ThemeColors): Field {
  const matrix = new Matrix4();
  const scale = new Vector3();
  const surfaces = {
    brick: createSurface("brick"),
    plank: createSurface("plank"),
    shingle: createSurface("shingle"),
    grass: createSurface("grass"),
    bark: createSurface("bark"),
    leaf: createSurface("leaf"),
    asphalt: createSurface("asphalt"),
  };
  surfaces.bark.repeat.set(2, 1);
  surfaces.leaf.repeat.set(3, 2);
  surfaces.grass.repeat.set((mapSize.halfX + groundRoom) / 3, (mapSize.halfZ + groundRoom) / 3);

  const ground = new Mesh(
    new PlaneGeometry((mapSize.halfX + groundRoom) * 2, (mapSize.halfZ + groundRoom) * 2).rotateX(
      -Math.PI / 2,
    ),
    new MeshLambertMaterial({ color: fieldColors.grass, map: surfaces.grass }),
  );
  const timber = new MeshLambertMaterial({ color: fieldColors.timber, map: surfaces.plank });
  const bricks = new MeshLambertMaterial({ map: surfaces.brick, vertexColors: true });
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
  const flat = [ground, ...roadParts];
  const lights = new Mesh(
    createLampLights(),
    new MeshBasicMaterial({ color: fieldColors.lampLight }),
  );
  const still = [
    new Mesh(createLampPosts(), new MeshLambertMaterial({ color: fieldColors.post })),
    new Mesh(createWalls(), bricks),
    new Mesh(createTimber(), timber),
    new Mesh(createFence(), timber),
    new Mesh(
      createCrates(),
      new MeshLambertMaterial({ color: fieldColors.crate, map: surfaces.plank }),
    ),
    new Mesh(
      createFloors(),
      new MeshLambertMaterial({ color: fieldColors.floor, map: surfaces.plank }),
    ),
  ];

  const roofs = new InstancedMesh(
    createRoof(),
    new MeshLambertMaterial({ map: surfaces.shingle }),
    houses.length,
  );
  const gables = new InstancedMesh(
    createGables(),
    new MeshLambertMaterial({ map: surfaces.brick }),
    houses.length,
  );
  const color = new Color();
  houses.forEach((_, index) => {
    roofs.setColorAt(index, color.set(roofPaints[index % roofPaints.length] ?? roofPaints[0]));
    gables.setColorAt(index, color.set(housePaint(index)));
  });

  const plant = (
    kind: "tree" | "pine",
    trunk: BufferGeometry,
    crown: BufferGeometry,
    color: string,
  ): readonly InstancedMesh[] => {
    const places = battleMap.filter((block) => block.kind === kind);
    const trunks = new InstancedMesh(trunk, bark, places.length);
    const crowns = new InstancedMesh(
      crown,
      new MeshLambertMaterial({ color, map: surfaces.leaf, vertexColors: true }),
      places.length,
    );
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

  const solid = [...still, roofs, gables, ...trees];
  for (const mesh of flat) {
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
  }
  for (const mesh of solid) {
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    mesh.matrixAutoUpdate = false;
  }

  let openHouse = -1;
  const coverHouse = (index: number, isCovered: boolean): void => {
    const house = houses[index];
    if (house === undefined) return;
    const size = isCovered ? 1 : 0;
    matrix.makeScale(size, size, size).setPosition(house.x, 0, house.z);
    for (const mesh of [roofs, gables]) {
      mesh.setMatrixAt(index, matrix);
      mesh.instanceMatrix.needsUpdate = true;
    }
  };
  houses.forEach((_, index) => {
    coverHouse(index, true);
  });

  return {
    parts: [...flat, ...solid, lights, wall],
    showZone: ({ x, z, radius }) => {
      wall.position.set(x, 0, z);
      wall.scale.set(radius, 1, radius);
    },
    openRoof: (x, z) => {
      const inside = findHouse(x, z, underRoof);
      if (inside === openHouse) return;
      coverHouse(openHouse, true);
      coverHouse(inside, false);
      openHouse = inside;
    },
    dispose: () => {
      for (const mesh of [roofs, gables, ...trees]) mesh.dispose();
      for (const mesh of [...flat, ...solid, lights, wall]) {
        mesh.geometry.dispose();
        for (const material of [mesh.material].flat()) material.dispose();
      }
      for (const surface of Object.values(surfaces)) surface.dispose();
    },
  };
}
