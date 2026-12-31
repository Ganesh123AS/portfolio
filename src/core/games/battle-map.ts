import { type BlockGrid, createBlockGrid } from "./block-grid";
import { isOnRoad, pavementHalf, roadHalf, roads } from "./battle-roads";

export { reachBlock } from "./block-grid";

export type BlockKind = "wall" | "crate" | "tree" | "pine" | "lamp";

export interface Block {
  readonly kind: BlockKind;
  readonly x: number;
  readonly z: number;
  readonly halfWidth: number;
  readonly halfDepth: number;
  readonly bottom: number;
  readonly top: number;
}

export interface Spot {
  x: number;
  z: number;
}

export interface Point extends Spot {
  y: number;
}

export const mapSize = { halfX: 72, halfZ: 122 } as const;
export const houseSize = { halfWidth: 6, halfDepth: 4.5, height: 3 } as const;

const wallHalf = 0.2;
const windowBottom = 1.1;
const lintelBottom = 2.25;
const trunkHalf = 0.42;
const treeCount = 190;
const treeRoom = 1.8;
const lampHalf = 0.12;
const lampGap = 26;
const spotGap = 14;
const cellSize = 8;
const tallestWalker = 1.9;
const edgeRoom = 0.001;
const walkerRoom = 1;

export const houses: readonly Readonly<Spot>[] = [
  { x: -48, z: -98 },
  { x: 18, z: -102 },
  { x: 3, z: -72 },
  { x: 50, z: -56 },
  { x: -48, z: -44 },
  { x: 14, z: -30 },
  { x: -21, z: -5 },
  { x: 47, z: 2 },
  { x: -50, z: 26 },
  { x: 14, z: 32 },
  { x: 50, z: 58 },
  { x: -21, z: 64 },
  { x: 18, z: 88 },
  { x: -48, z: 98 },
  { x: -21, z: -68 },
  { x: -21, z: -38 },
  { x: -54, z: -68 },
  { x: 18, z: -52 },
  { x: -52, z: -5 },
  { x: 9, z: 2 },
  { x: -21, z: 24 },
  { x: -49, z: 70 },
  { x: 17, z: 63 },
  { x: 54, z: -34 },
  { x: 56, z: 27 },
  { x: 54, z: 84 },
  { x: 52, z: -102 },
  { x: -21, z: 92 },
];

const crates = [
  [-14, -46, 1.1, 2.3],
  [-15.9, -46.4, 0.8, 1.3],
  [24, -10, 1.1, 2.3],
  [16, 12, 1.1, 2.3],
  [17.9, 12.4, 0.7, 1.3],
  [-44, 12, 1.1, 2.3],
  [-22, -26, 0.8, 1.3],
  [25, -72, 1.1, 2.3],
  [-26, 36, 1.1, 2.3],
  [-24.1, 36.6, 0.7, 1.3],
  [41, 34, 1.1, 2.3],
  [42, 72, 1.1, 2.3],
  [-64, -10, 1.1, 2.3],
  [2, -98, 1.1, 2.3],
  [3.9, -98.5, 0.7, 1.3],
  [64, -26, 1.1, 2.3],
  [66, 36, 0.8, 1.3],
  [-62, 60, 1.1, 2.3],
  [-1, 12, 0.8, 1.3],
  [3, 51, 1.1, 2.3],
  [-26, -77, 1.1, 2.3],
  [56, -78, 1.1, 2.3],
  [-1, 102, 1.1, 2.3],
  [0.9, 102.5, 0.7, 1.3],
  [44, 102, 1.1, 2.3],
  [-62, -76, 1.1, 2.3],
  [-28, 86, 0.8, 1.3],
  [4, 66, 0.8, 1.3],
] as const;

function buildHouse({ x, z }: Readonly<Spot>): Block[] {
  const { halfWidth: wide, halfDepth: deep, height } = houseSize;
  const wall = (
    awayX: number,
    awayZ: number,
    halfWidth: number,
    halfDepth: number,
    bottom = 0,
    top: number = height,
  ): Block => ({ kind: "wall", x: x + awayX, z: z + awayZ, halfWidth, halfDepth, bottom, top });
  return [-1, 1].flatMap((side) => [
    wall(-3.8, side * deep, 2.4, wallHalf),
    wall(3.8, side * deep, 2.4, wallHalf),
    wall(0, side * deep, 1.4, wallHalf, lintelBottom),
    wall(side * wide, -3.1, wallHalf, 1.4),
    wall(side * wide, 3.1, wallHalf, 1.4),
    wall(side * wide, 0, wallHalf, 1.7, 0, windowBottom),
    wall(side * wide, 0, wallHalf, 1.7, lintelBottom),
  ]);
}

export function findHouse(x: number, z: number, room = 0): number {
  return houses.findIndex(
    (house) =>
      Math.abs(house.x - x) < houseSize.halfWidth + room &&
      Math.abs(house.z - z) < houseSize.halfDepth + room,
  );
}

export function isClear(blocks: readonly Block[], x: number, z: number, room: number): boolean {
  return blocks.every(
    (block) =>
      Math.abs(block.x - x) > block.halfWidth + room ||
      Math.abs(block.z - z) > block.halfDepth + room,
  );
}

function listLamps(blocks: readonly Block[]): readonly Block[] {
  return roads.flatMap(({ along, at }) => {
    const length = along === "x" ? mapSize.halfX : mapSize.halfZ;
    const count = Math.floor((length * 2) / lampGap);
    return Array.from({ length: count }, (_, index): Block => {
      const beside = at + (index % 2 === 0 ? 1 : -1) * (pavementHalf - 0.4);
      const place = -length + (index + 0.5) * lampGap;
      const [x, z] = along === "x" ? [place, beside] : [beside, place];
      return { kind: "lamp", x, z, halfWidth: lampHalf, halfDepth: lampHalf, bottom: 0, top: 5 };
    }).filter(({ x, z }) => !isOnRoad(x, z) && isClear(blocks, x, z, 0.5));
  });
}

function buildMap(): readonly Block[] {
  const blocks = [
    ...houses.flatMap(buildHouse),
    ...crates.map(([x, z, half, top]): Block => {
      return { kind: "crate", x, z, halfWidth: half, halfDepth: half, bottom: 0, top };
    }),
  ];
  blocks.push(...listLamps(blocks));
  for (let index = 0; index < treeCount; index += 1) {
    const x = (((index * 0.754877) % 1) * 2 - 1) * (mapSize.halfX - 3);
    const z = (((index * 0.569841) % 1) * 2 - 1) * (mapSize.halfZ - 3);
    if (isOnRoad(x, z, pavementHalf - roadHalf + treeRoom)) continue;
    if (findHouse(x, z, 3.5) >= 0 || !isClear(blocks, x, z, 2.2)) continue;
    const kind = index % 3 === 0 ? "pine" : "tree";
    blocks.push({ kind, x, z, halfWidth: trunkHalf, halfDepth: trunkHalf, bottom: 0, top: 6 });
  }
  return blocks;
}

export const battleMap = buildMap();

const columns = Math.round((mapSize.halfX * 2) / spotGap) - 1;
const rows = Math.round((mapSize.halfZ * 2) / spotGap) - 1;

export const openSpots: readonly Readonly<Spot>[] = Array.from(
  { length: columns * rows },
  (_, index) => ({
    x: ((index % columns) - (columns - 1) / 2) * spotGap,
    z: (Math.floor(index / columns) - (rows - 1) / 2) * spotGap,
  }),
).filter(({ x, z }) => isClear(battleMap, x, z, 1));

const sight = createBlockGrid(battleMap, { area: mapSize, cellSize, margin: edgeRoom });

export function castRay(from: Point, way: Point, farthest: number): number {
  const ground = way.y < 0 ? Math.min(farthest, -from.y / way.y) : farthest;
  return sight.reach(from, way, ground);
}

const sightLine: Point = { x: 0, y: 0, z: 0 };

export function canSee(from: Point, target: Point): boolean {
  sightLine.x = target.x - from.x;
  sightLine.y = target.y - from.y;
  sightLine.z = target.z - from.z;
  return sight.reach(from, sightLine, 1) >= 1;
}

const clamp = (value: number, low: number, high: number): number =>
  Math.min(high, Math.max(low, value));

const walkers = createBlockGrid(
  battleMap.filter(({ bottom }) => bottom < tallestWalker),
  { area: mapSize, cellSize, margin: walkerRoom },
);

const solids = createBlockGrid(
  [
    ...battleMap.filter(({ kind }) => kind !== "wall"),
    ...houses.map(({ x, z }): Block => {
      const { halfWidth, halfDepth, height } = houseSize;
      return {
        kind: "wall",
        x,
        z,
        halfWidth: halfWidth + wallHalf,
        halfDepth: halfDepth + wallHalf,
        bottom: 0,
        top: height,
      };
    }),
  ],
  { area: mapSize, cellSize, margin: walkerRoom },
);

function pushOut(spot: Spot, radius: number, grid: BlockGrid): void {
  spot.x = clamp(spot.x, -mapSize.halfX, mapSize.halfX);
  spot.z = clamp(spot.z, -mapSize.halfZ, mapSize.halfZ);
  for (const { x, z, halfWidth, halfDepth } of grid.near(spot.x, spot.z)) {
    const awayX = spot.x - x;
    const awayZ = spot.z - z;
    const deepX = halfWidth + radius - Math.abs(awayX);
    const deepZ = halfDepth + radius - Math.abs(awayZ);
    if (deepX <= 0 || deepZ <= 0) continue;
    if (deepX < deepZ) spot.x += awayX < 0 ? -deepX : deepX;
    else spot.z += awayZ < 0 ? -deepZ : deepZ;
  }
}

export function keepClear(spot: Spot, radius: number): void {
  pushOut(spot, radius, walkers);
}

export function keepOutside(spot: Spot, radius: number): void {
  pushOut(spot, radius, solids);
}
