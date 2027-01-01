import { isRiver } from "./battle-land";
import { isOnRoad, pavementHalf, roadHalf } from "./battle-roads";

export interface Spot {
  x: number;
  z: number;
}

export const mapSize = { halfX: 340, halfZ: 210 } as const;
export const houseSize = { halfWidth: 6, halfDepth: 4.5, height: 3 } as const;

const firstHouses: readonly Readonly<Spot>[] = [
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
  { x: -124, z: -60 },
  { x: -156, z: -52 },
  { x: -124, z: 8 },
  { x: -156, z: 14 },
  { x: -98, z: 20 },
  { x: -124, z: 72 },
  { x: -156, z: 80 },
  { x: -182, z: -4 },
  { x: -98, z: -108 },
  { x: -158, z: -106 },
  { x: -96, z: 68 },
  { x: 134, z: -60 },
  { x: 168, z: -50 },
  { x: 134, z: 8 },
  { x: 168, z: 16 },
  { x: 134, z: 72 },
  { x: 168, z: 84 },
  { x: 128, z: -106 },
  { x: 184, z: -106 },
];

const firstCrates = [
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
  [-110, -32, 1.1, 2.3],
  [-172, 32, 1.1, 2.3],
  [-112, 94, 1.1, 2.3],
  [-174, -66, 1.1, 2.3],
  [118, -34, 1.1, 2.3],
  [119.9, -34.4, 0.7, 1.3],
  [140, 30, 1.1, 2.3],
  [182, 32, 1.1, 2.3],
  [120, 92, 1.1, 2.3],
  [186, -70, 1.1, 2.3],
] as const;

const villageGap = { x: 42, z: 38 } as const;
const houseRoom = { x: 24, z: 22 } as const;
const roadRoom = pavementHalf - roadHalf + 1.5;
const skipEvery = 4;
const crateEvery = 3;

const isHouseOnRoad = ({ x, z }: Readonly<Spot>): boolean =>
  [-1, 0, 1].some((sideX) =>
    [-1, 0, 1].some((sideZ) =>
      isOnRoad(x + sideX * houseSize.halfWidth, z + sideZ * houseSize.halfDepth, roadRoom),
    ),
  );

function buildVillages(): readonly Readonly<Spot>[] {
  const columns = Math.floor((mapSize.halfX - 14) / villageGap.x);
  const rows = Math.floor((mapSize.halfZ - 12) / villageGap.z);
  const places: Readonly<Spot>[] = [];
  for (let row = -rows; row <= rows; row += 1) {
    for (let column = -columns; column <= columns; column += 1) {
      const index = (row + rows) * (columns * 2 + 1) + column + columns;
      const x = column * villageGap.x + ((index * 7) % 9) - 4;
      const z = row * villageGap.z + ((index * 5) % 7) - 3;
      const isFree = firstHouses.every(
        (house) => Math.abs(house.x - x) > houseRoom.x || Math.abs(house.z - z) > houseRoom.z,
      );
      const isOld = Math.abs(x) < 200 && Math.abs(z) < 122;
      if (isOld || !isFree || index % skipEvery === 1) continue;
      if (isRiver(x, houseSize.halfWidth + 4) || isHouseOnRoad({ x, z })) continue;
      places.push({ x, z });
    }
  }
  return places;
}

const villages = buildVillages();

export const houses: readonly Readonly<Spot>[] = [...firstHouses, ...villages];

export const crates: readonly (readonly [x: number, z: number, half: number, top: number])[] = [
  ...firstCrates,
  ...villages
    .filter((_, index) => index % crateEvery === 0)
    .map(({ x, z }) => [x + 9.5, z + 2, 1.1, 2.3] as const)
    .filter(([x, z]) => !isOnRoad(x, z, roadRoom + 1) && !isRiver(x, 2)),
];
