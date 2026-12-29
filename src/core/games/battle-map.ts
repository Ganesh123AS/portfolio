export type BlockKind = "wall" | "crate" | "tree" | "pine";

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
const treeCount = 120;
const spotGap = 14;
const cellSize = 8;
const tallestWalker = 1.9;

export const houses: readonly Readonly<Spot>[] = [
  { x: -40, z: -96 },
  { x: 30, z: -100 },
  { x: 2, z: -72 },
  { x: 50, z: -56 },
  { x: -48, z: -44 },
  { x: 14, z: -28 },
  { x: -18, z: -8 },
  { x: 46, z: 2 },
  { x: -50, z: 26 },
  { x: 14, z: 32 },
  { x: 50, z: 56 },
  { x: -22, z: 64 },
  { x: 18, z: 88 },
  { x: -48, z: 98 },
];

const crates = [
  [-14, -46, 1.1, 2.3],
  [-12, -44.6, 0.8, 1.3],
  [30, -14, 1.1, 2.3],
  [16, 12, 1.1, 2.3],
  [17.9, 12.4, 0.7, 1.3],
  [-36, 8, 1.1, 2.3],
  [-22, -26, 0.8, 1.3],
  [28, -72, 1.1, 2.3],
  [-30, 40, 1.1, 2.3],
  [-28.1, 40.6, 0.7, 1.3],
  [34, 30, 1.1, 2.3],
  [36, 74, 1.1, 2.3],
  [-60, -14, 1.1, 2.3],
  [-10, -98, 1.1, 2.3],
  [-8.1, -98.5, 0.7, 1.3],
  [60, -28, 1.1, 2.3],
  [58, 30, 0.8, 1.3],
  [-58, 60, 1.1, 2.3],
  [0, 10, 0.8, 1.3],
  [-4, 46, 1.1, 2.3],
  [-24, -74, 1.1, 2.3],
  [54, -84, 1.1, 2.3],
  [-4, 104, 1.1, 2.3],
  [-2.1, 104.5, 0.7, 1.3],
  [44, 104, 1.1, 2.3],
  [-62, -72, 1.1, 2.3],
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

function buildMap(): readonly Block[] {
  const blocks = [
    ...houses.flatMap(buildHouse),
    ...crates.map(([x, z, half, top]): Block => {
      return { kind: "crate", x, z, halfWidth: half, halfDepth: half, bottom: 0, top };
    }),
  ];
  for (let index = 0; index < treeCount; index += 1) {
    const x = (((index * 0.754877) % 1) * 2 - 1) * (mapSize.halfX - 3);
    const z = (((index * 0.569841) % 1) * 2 - 1) * (mapSize.halfZ - 3);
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

export function reachBlock(block: Block, from: Point, to: Point): number {
  let enter = 0;
  let leave = Infinity;
  const cross = (start: number, way: number, low: number, high: number): void => {
    if (way === 0) {
      if (start < low || start > high) enter = Infinity;
      return;
    }
    const first = (low - start) / way;
    const second = (high - start) / way;
    enter = Math.max(enter, Math.min(first, second));
    leave = Math.min(leave, Math.max(first, second));
  };
  cross(from.x, to.x, block.x - block.halfWidth, block.x + block.halfWidth);
  if (enter > leave) return Infinity;
  cross(from.z, to.z, block.z - block.halfDepth, block.z + block.halfDepth);
  if (enter > leave) return Infinity;
  cross(from.y, to.y, block.bottom, block.top);
  return enter <= leave ? enter : Infinity;
}

export function castRay(from: Point, way: Point, farthest: number): number {
  let nearest = farthest;
  if (way.y < 0) nearest = Math.min(nearest, -from.y / way.y);
  for (const block of battleMap) nearest = Math.min(nearest, reachBlock(block, from, way));
  return nearest;
}

const sightLine: Point = { x: 0, y: 0, z: 0 };

export function canSee(from: Point, target: Point): boolean {
  sightLine.x = target.x - from.x;
  sightLine.y = target.y - from.y;
  sightLine.z = target.z - from.z;
  return battleMap.every((block) => reachBlock(block, from, sightLine) >= 1);
}

const clamp = (value: number, low: number, high: number): number =>
  Math.min(high, Math.max(low, value));

const cellOf = (x: number, z: number): number =>
  Math.floor((x + mapSize.halfX) / cellSize) * 1000 + Math.floor((z + mapSize.halfZ) / cellSize);

function sortIntoCells(): ReadonlyMap<number, readonly Block[]> {
  const cells = new Map<number, Block[]>();
  const low = battleMap.filter(({ bottom }) => bottom < tallestWalker);
  for (let x = -mapSize.halfX; x <= mapSize.halfX + cellSize; x += cellSize) {
    for (let z = -mapSize.halfZ; z <= mapSize.halfZ + cellSize; z += cellSize) {
      const [middleX, middleZ] = [x + cellSize / 2, z + cellSize / 2];
      const near = low.filter((block) => !isClear([block], middleX, middleZ, cellSize / 2 + 1));
      if (near.length > 0) cells.set(cellOf(middleX, middleZ), near);
    }
  }
  return cells;
}

const cells = sortIntoCells();

export function keepClear(spot: Spot, radius: number): void {
  spot.x = clamp(spot.x, -mapSize.halfX, mapSize.halfX);
  spot.z = clamp(spot.z, -mapSize.halfZ, mapSize.halfZ);
  for (const { x, z, halfWidth, halfDepth } of cells.get(cellOf(spot.x, spot.z)) ?? []) {
    const awayX = spot.x - x;
    const awayZ = spot.z - z;
    const deepX = halfWidth + radius - Math.abs(awayX);
    const deepZ = halfDepth + radius - Math.abs(awayZ);
    if (deepX <= 0 || deepZ <= 0) continue;
    if (deepX < deepZ) spot.x += awayX < 0 ? -deepX : deepX;
    else spot.z += awayZ < 0 ? -deepZ : deepZ;
  }
}
