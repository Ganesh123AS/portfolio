import { type BlockGrid, createBlockGrid } from "./block-grid";
import { bridges, cityHalf, isDesert, isRiver, readDepth, river } from "./battle-land";
import { isOnRoad, pavementHalf, roadHalf, roads } from "./battle-roads";
import { crates, houses, houseSize, mapSize, type Spot } from "./battle-towns";

export { reachBlock } from "./block-grid";
export { houses, houseSize, mapSize, type Spot } from "./battle-towns";

export type BlockKind =
  "wall" | "floor" | "crate" | "tree" | "pine" | "cactus" | "rock" | "lamp" | "water";

export interface Block {
  readonly kind: BlockKind;
  readonly x: number;
  readonly z: number;
  readonly halfWidth: number;
  readonly halfDepth: number;
  readonly bottom: number;
  readonly top: number;
}

export interface Point extends Spot {
  y: number;
}

const wallHalf = 0.2;
const mostStoreys = 4;
const parapet = 1.1;
const slabDepth = 0.15;
const stairRun = 3;
const stairHalf = 0.75;
const stairAway = houseSize.halfWidth - wallHalf - stairHalf;
const stepUp = 0.6;
const bodyHeight = 1.9;
const stepOver = 0.3;
const tuckedHeight = 1;
const windowBottom = 1.1;
const lintelBottom = 2.25;
const trunkHalf = 0.42;
const treeCount = 190;
const treeRoom = 1.8;
const lampHalf = 0.12;
const lampGap = 26;
const spotGap = 14;
const cellSize = 8;
const edgeRoom = 0.001;
const walkerRoom = 1;

export const countStoreys = (house: number): number => 1 + (house % mostStoreys);

export interface Stair {
  readonly level: number;
  readonly side: -1 | 1;
  readonly x: number;
  readonly z: number;
  readonly halfWidth: number;
  readonly run: number;
}

export function listStairs(house: number): readonly Stair[] {
  const place = houses[house];
  if (place === undefined) return [];
  return Array.from({ length: countStoreys(house) }, (_, level): Stair => {
    const side = level % 2 === 0 ? 1 : -1;
    const x = place.x + side * stairAway;
    return { level, side, x, z: place.z, halfWidth: stairHalf, run: stairRun };
  });
}

const stairs = houses.map((_, house) => listStairs(house));

const isOnStair = (stair: Stair, x: number, z: number): boolean =>
  Math.abs(x - stair.x) <= stair.halfWidth && Math.abs(z - stair.z) <= stair.run;

const stairHeight = ({ level, side, z, run }: Stair, at: number): number =>
  (level + (side * (at - z) + run) / (run * 2)) * houseSize.height;

export function floorAt(x: number, z: number, y: number): number {
  const house = findHouse(x, z);
  let floor = 0 - readDepth(x, z);
  for (const stair of stairs[house] ?? []) {
    const onStair = isOnStair(stair, x, z);
    const top = (stair.level + 1) * houseSize.height;
    if (!onStair && top <= y + stepUp) floor = Math.max(floor, top);
    const step = onStair ? stairHeight(stair, z) : Infinity;
    if (step <= y + stepUp) floor = Math.max(floor, step);
  }
  return floor;
}

export function hitsStair(x: number, z: number, y: number): boolean {
  return (stairs[findHouse(x, z)] ?? []).some((stair) => {
    if (!isOnStair(stair, x, z)) return false;
    const step = stairHeight(stair, z);
    return step > y + stepUp && step < y + bodyHeight;
  });
}

function buildHouse({ x, z }: Readonly<Spot>, house: number): Block[] {
  const { halfWidth: wide, halfDepth: deep, height } = houseSize;
  const storeys = countStoreys(house);
  const roof = storeys * height;
  const block = (
    kind: BlockKind,
    awayX: number,
    awayZ: number,
    halfWidth: number,
    halfDepth: number,
    bottom: number,
    top: number,
  ): Block => ({ kind, x: x + awayX, z: z + awayZ, halfWidth, halfDepth, bottom, top });
  const storey = (level: number): Block[] => {
    const base = level * height;
    const [sill, lintel, top] = [base + windowBottom, base + lintelBottom, base + height];
    return ([-1, 1] as const).flatMap((side) => [
      block("wall", -3.8, side * deep, 2.4, wallHalf, base, top),
      block("wall", 3.8, side * deep, 2.4, wallHalf, base, top),
      block("wall", 0, side * deep, 1.4, wallHalf, lintel, top),
      ...(level === 0 ? [] : [block("wall", 0, side * deep, 1.4, wallHalf, base, sill)]),
      block("wall", side * wide, -3.1, wallHalf, 1.4, base, top),
      block("wall", side * wide, 3.1, wallHalf, 1.4, base, top),
      block("wall", side * wide, 0, wallHalf, 1.7, base, sill),
      block("wall", side * wide, 0, wallHalf, 1.7, lintel, top),
    ]);
  };
  const slab = (stair: Stair): Block[] => {
    const top = (stair.level + 1) * height;
    const inner = stairAway - stairHalf;
    const landing = (deep - stairRun) / 2;
    const strip = (wide - inner) / 2;
    const lay = (awayX: number, awayZ: number, halfWidth: number, halfDepth: number): Block =>
      block("floor", awayX, awayZ, halfWidth, halfDepth, top - slabDepth, top);
    return [
      lay((-stair.side * (wide - inner)) / 2, 0, (wide + inner) / 2, deep),
      lay(stair.side * (inner + strip), stairRun + landing, strip, landing),
      lay(stair.side * (inner + strip), -stairRun - landing, strip, landing),
    ];
  };
  const edges = ([-1, 1] as const).flatMap((side) => [
    block("wall", 0, side * deep, wide, wallHalf, roof, roof + parapet),
    block("wall", side * wide, 0, wallHalf, deep, roof, roof + parapet),
  ]);
  return [
    ...Array.from({ length: storeys }, (_, level) => storey(level)).flat(),
    ...listStairs(house).flatMap(slab),
    ...edges,
  ];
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
    const length = along === "x" ? cityHalf.x : cityHalf.z;
    if (along === "z" && Math.abs(at) > cityHalf.x) return [];
    const count = Math.floor((length * 2) / lampGap);
    return Array.from({ length: count }, (_, index): Block => {
      const beside = at + (index % 2 === 0 ? 1 : -1) * (pavementHalf - 0.4);
      const place = -length + (index + 0.5) * lampGap;
      const [x, z] = along === "x" ? [place, beside] : [beside, place];
      return { kind: "lamp", x, z, halfWidth: lampHalf, halfDepth: lampHalf, bottom: 0, top: 5 };
    }).filter(({ x, z }) => !isOnRoad(x, z) && isClear(blocks, x, z, 0.5));
  });
}

const wildCount = 1150;
const wildRoom = 2.2;

function growWild(blocks: readonly Block[], index: number): Block | undefined {
  const x = (((index * 0.7548777) % 1) * 2 - 1) * (mapSize.halfX - 3);
  const z = (((index * 0.5698403) % 1) * 2 - 1) * (mapSize.halfZ - 3);
  const isInCity = Math.abs(x) < cityHalf.x + 2 && Math.abs(z) < cityHalf.z + 2;
  if (isInCity || isRiver(x, 3)) return undefined;
  if (isOnRoad(x, z, pavementHalf - roadHalf + treeRoom)) return undefined;
  if (findHouse(x, z, 3.5) >= 0 || !isClear(blocks, x, z, wildRoom)) return undefined;
  const grow = (kind: BlockKind, half: number, top: number): Block => ({
    kind,
    x,
    z,
    halfWidth: half,
    halfDepth: half,
    bottom: 0,
    top,
  });
  if (!isDesert(x)) return grow(index % 4 === 0 ? "tree" : "pine", trunkHalf, 6);
  if (index % 3 === 0) return undefined;
  const size = 0.9 + (index % 7) * 0.12;
  return index % 3 === 1 ? grow("rock", size, size * 1.5) : grow("cactus", 0.3, 2.8);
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
    const x = (((index * 0.754877) % 1) * 2 - 1) * (cityHalf.x - 3);
    const z = (((index * 0.569841) % 1) * 2 - 1) * (cityHalf.z - 3);
    if (isOnRoad(x, z, pavementHalf - roadHalf + treeRoom)) continue;
    if (findHouse(x, z, 3.5) >= 0 || !isClear(blocks, x, z, 2.2)) continue;
    const kind = index % 3 === 0 ? "pine" : "tree";
    blocks.push({ kind, x, z, halfWidth: trunkHalf, halfDepth: trunkHalf, bottom: 0, top: 6 });
  }
  for (let index = 1; index <= wildCount; index += 1) {
    const wild = growWild(blocks, index);
    if (wild !== undefined) blocks.push(wild);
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
).filter(({ x, z }) => !isRiver(x, 2) && isClear(battleMap, x, z, 1));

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
  battleMap.filter(({ kind }) => kind !== "floor"),
  { area: mapSize, cellSize, margin: walkerRoom },
);

const waters = [...bridges, mapSize.halfZ + pavementHalf].map((at, index): Block => {
  const from = index === 0 ? -mapSize.halfZ : (bridges[index - 1] ?? 0) + pavementHalf;
  const to = at - pavementHalf;
  return {
    kind: "water",
    x: (river.from + river.to) / 2,
    z: (from + to) / 2,
    halfWidth: (river.to - river.from) / 2,
    halfDepth: (to - from) / 2,
    bottom: 0,
    top: 1,
  };
});

const solids = createBlockGrid(
  [
    ...waters,
    ...battleMap.filter(({ kind }) => kind !== "wall" && kind !== "floor"),
    ...houses.map(({ x, z }, house): Block => {
      const { halfWidth, halfDepth, height } = houseSize;
      return {
        kind: "wall",
        x,
        z,
        halfWidth: halfWidth + wallHalf,
        halfDepth: halfDepth + wallHalf,
        bottom: 0,
        top: countStoreys(house) * height,
      };
    }),
  ],
  { area: mapSize, cellSize, margin: walkerRoom },
);

function pushOut(spot: Spot, radius: number, grid: BlockGrid, y = 0, tall = bodyHeight): void {
  spot.x = clamp(spot.x, -mapSize.halfX, mapSize.halfX);
  spot.z = clamp(spot.z, -mapSize.halfZ, mapSize.halfZ);
  for (const { x, z, halfWidth, halfDepth, bottom, top } of grid.near(spot.x, spot.z)) {
    if (bottom >= y + tall || top <= y + stepOver) continue;
    const awayX = spot.x - x;
    const awayZ = spot.z - z;
    const deepX = halfWidth + radius - Math.abs(awayX);
    const deepZ = halfDepth + radius - Math.abs(awayZ);
    if (deepX <= 0 || deepZ <= 0) continue;
    if (deepX < deepZ) spot.x += awayX < 0 ? -deepX : deepX;
    else spot.z += awayZ < 0 ? -deepZ : deepZ;
  }
}

export function keepClear(spot: Spot, radius: number, y = 0, isTucked = false): void {
  pushOut(spot, radius, walkers, y, isTucked ? tuckedHeight : bodyHeight);
}

export function keepOutside(spot: Spot, radius: number): void {
  pushOut(spot, radius, solids);
}
