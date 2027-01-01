import { type Block, houses, keepOutside, type Point, reachBlock, type Spot } from "./battle-map";
import { isOnRoad } from "./battle-roads";
import type { BattleGame, Orders, Vehicle, VehicleKind } from "./battle-state";

export interface VehicleRules {
  readonly roadSpeed: number;
  readonly fieldSpeed: number;
  readonly reverse: number;
  readonly pull: number;
  readonly brake: number;
  readonly coast: number;
  readonly turn: number;
  readonly radius: number;
  readonly half: number;
  readonly reach: number;
  readonly exit: number;
  readonly shelter: number;
}

export const vehicleRules: Readonly<Record<VehicleKind, VehicleRules>> = {
  car: {
    roadSpeed: 22,
    fieldSpeed: 14,
    reverse: 6,
    pull: 9,
    brake: 22,
    coast: 5,
    turn: 1.5,
    radius: 0.95,
    half: 1.15,
    reach: 3,
    exit: 1.9,
    shelter: 0.5,
  },
  bicycle: {
    roadSpeed: 11,
    fieldSpeed: 8.5,
    reverse: 2,
    pull: 6,
    brake: 14,
    coast: 3,
    turn: 2.2,
    radius: 0.4,
    half: 0.5,
    reach: 2,
    exit: 0.9,
    shelter: 1,
  },
};

const quarter = Math.PI / 2;
const half = Math.PI;
const steerFrom = 5;
const steerEase = 8;
const ends = [-1, 1] as const;
const contacts = [-1, 0, 1] as const;
const carBox: Block = {
  kind: "crate",
  x: 0,
  z: 0,
  halfWidth: 0.9,
  halfDepth: 2.1,
  bottom: 0,
  top: 1.4,
};

const parkedCars = [
  [-5.9, -60, 0],
  [-10.1, 8, half],
  [-5.9, 76, 0],
  [35.1, -44, 0],
  [30.9, 62, half],
  [-37.1, 30, half],
  [-32.9, -52, 0],
  [8, -83.9, -quarter],
  [54, 46.1, quarter],
  [-56, -15.4, -quarter],
  [-20, 106.9, quarter],
  [62, -88.1, quarter],
  [-137.9, -40, 0],
  [-142.1, 64, half],
  [-104, -15.4, -quarter],
  [152.1, -2, 0],
  [147.9, 70, half],
  [96, 46.1, quarter],
  [-227.9, -40, 0],
  [-232.1, 120, half],
  [-299.9, 60, 0],
  [-304.1, -120, half],
  [254.1, -120, 0],
  [249.9, 80, half],
  [-60, -162.9, -quarter],
  [140, -167.1, quarter],
  [20, 174.1, quarter],
  [-170, 169.9, -quarter],
  [300, 41.9, -quarter],
] as const;

const bicycleEvery = 3;

export const parkedBicycles: readonly Readonly<Spot>[] = houses
  .filter((_, index) => index % bicycleEvery === 0)
  .map(({ x, z }) => ({ x: x + 3.6, z: z + 5.5 }));

export const carCount = parkedCars.length;
export const bicycleCount = parkedBicycles.length + 1;

const park = (kind: VehicleKind, x: number, z: number, yaw: number): Vehicle => ({
  kind,
  x,
  z,
  yaw,
  speed: 0,
  steer: 0,
  travelled: 0,
});

export function parkVehicles(start: Readonly<Spot>): readonly Vehicle[] {
  const nearby = { x: start.x + 1.8, z: start.z };
  keepOutside(nearby, vehicleRules.bicycle.radius);
  return [
    ...parkedCars.map(([x, z, yaw]) => park("car", x, z, yaw)),
    ...parkedBicycles.map(({ x, z }) => park("bicycle", x, z, quarter)),
    park("bicycle", nearby.x, nearby.z, 0),
  ];
}

export function findVehicle({ vehicles, player }: BattleGame): Vehicle | undefined {
  let nearest: Vehicle | undefined;
  let closest = Infinity;
  if (player.y >= 1) return undefined;
  for (const vehicle of vehicles) {
    const away = Math.hypot(vehicle.x - player.x, vehicle.z - player.z);
    if (away >= closest || away > vehicleRules[vehicle.kind].reach) continue;
    nearest = vehicle;
    closest = away;
  }
  return nearest;
}

export function keepFromCars(
  spot: Spot,
  radius: number,
  vehicles: readonly Vehicle[],
  own?: Vehicle,
): void {
  const { half: middle, radius: wide } = vehicleRules.car;
  for (const vehicle of vehicles) {
    if (vehicle.kind !== "car" || vehicle === own) continue;
    if (Math.abs(vehicle.x - spot.x) > 4 || Math.abs(vehicle.z - spot.z) > 4) continue;
    for (const end of contacts) {
      const awayX = spot.x - (vehicle.x - Math.sin(vehicle.yaw) * end * middle);
      const awayZ = spot.z - (vehicle.z - Math.cos(vehicle.yaw) * end * middle);
      const away = Math.max(0.01, Math.hypot(awayX, awayZ));
      const deep = wide + radius - away;
      if (deep <= 0) continue;
      spot.x += (awayX / away) * deep;
      spot.z += (awayZ / away) * deep;
    }
  }
}

const localFrom: Point = { x: 0, y: 0, z: 0 };
const localWay: Point = { x: 0, y: 0, z: 0 };

export function reachCars(
  { vehicles, riding }: BattleGame,
  from: Point,
  way: Point,
  farthest: number,
): number {
  let nearest = farthest;
  for (const vehicle of vehicles) {
    if (vehicle.kind !== "car" || vehicle === riding) continue;
    const [sin, cos] = [Math.sin(vehicle.yaw), Math.cos(vehicle.yaw)];
    const awayX = from.x - vehicle.x;
    const awayZ = from.z - vehicle.z;
    localFrom.x = awayX * cos - awayZ * sin;
    localFrom.y = from.y;
    localFrom.z = awayX * sin + awayZ * cos;
    localWay.x = way.x * cos - way.z * sin;
    localWay.y = way.y;
    localWay.z = way.x * sin + way.z * cos;
    nearest = Math.min(nearest, reachBlock(carBox, localFrom, localWay));
  }
  return nearest;
}

export function leaveVehicle(game: BattleGame): void {
  const { riding, player } = game;
  if (riding === undefined) return;
  const { exit } = vehicleRules[riding.kind];
  riding.speed = 0;
  riding.steer = 0;
  game.riding = undefined;
  player.x = riding.x - Math.cos(riding.yaw) * exit;
  player.z = riding.z + Math.sin(riding.yaw) * exit;
  player.isMoving = false;
  keepOutside(player, 0.45);
  keepFromCars(player, 0.45, game.vehicles);
}

export function ride(game: BattleGame): void {
  const { player } = game;
  if (player.life === 0) return;
  if (game.riding !== undefined) {
    leaveVehicle(game);
    return;
  }
  const vehicle = findVehicle(game);
  if (vehicle === undefined) return;
  game.riding = vehicle;
  game.isScoped = false;
  game.scopeStep = 0;
  Object.assign(player, { x: vehicle.x, z: vehicle.z, yaw: vehicle.yaw });
}

const limit = (value: number, most: number): number => Math.min(most, Math.max(-most, value));

function changeSpeed(vehicle: Vehicle, push: number, seconds: number): void {
  const rules = vehicleRules[vehicle.kind];
  const top = isOnRoad(vehicle.x, vehicle.z) ? rules.roadSpeed : rules.fieldSpeed;
  const wanted = push > 0 ? top * push : rules.reverse * push;
  const isStopping = wanted * vehicle.speed < 0;
  const isSlowing = Math.abs(wanted) < Math.abs(vehicle.speed);
  const change = isStopping ? rules.brake : isSlowing ? rules.coast : rules.pull;
  vehicle.speed += limit(wanted - vehicle.speed, change * seconds);
}

const bumper: Spot = { x: 0, z: 0 };

function bump(game: BattleGame, vehicle: Vehicle, travelled: number): void {
  const { half: middle, radius } = vehicleRules[vehicle.kind];
  let pushed = 0;
  for (const end of ends) {
    const x = vehicle.x - Math.sin(vehicle.yaw) * end * middle;
    const z = vehicle.z - Math.cos(vehicle.yaw) * end * middle;
    bumper.x = x;
    bumper.z = z;
    keepOutside(bumper, radius);
    keepFromCars(bumper, radius, game.vehicles, vehicle);
    vehicle.x += bumper.x - x;
    vehicle.z += bumper.z - z;
    pushed += Math.hypot(bumper.x - x, bumper.z - z);
  }
  if (pushed > 0.001) vehicle.speed *= Math.max(0, 1 - pushed / Math.max(0.01, travelled));
}

export function driveVehicle(
  game: BattleGame,
  vehicle: Vehicle,
  { moveX, moveY }: Orders,
  seconds: number,
): void {
  const { player } = game;
  const wheel = -limit(moveX, 1);
  changeSpeed(vehicle, limit(moveY, 1), seconds);
  vehicle.steer += (wheel - vehicle.steer) * Math.min(1, steerEase * seconds);
  const grip = limit(vehicle.speed / steerFrom, 1);
  const turn = vehicle.steer * vehicleRules[vehicle.kind].turn * grip * seconds;
  const travelled = vehicle.speed * seconds;
  vehicle.yaw += turn;
  player.yaw += turn;
  vehicle.x -= Math.sin(vehicle.yaw) * travelled;
  vehicle.z -= Math.cos(vehicle.yaw) * travelled;
  vehicle.travelled += travelled;
  bump(game, vehicle, Math.abs(travelled));
  player.x = vehicle.x;
  player.z = vehicle.z;
  player.isMoving = Math.abs(vehicle.speed) > 1;
  player.stride += travelled;
}
