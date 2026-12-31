import { describe, expect, test } from "vitest";

import {
  type BattleGame,
  findVehicle,
  type Orders,
  readGun,
  ride,
  startBattle,
  stepBattle,
  type Vehicle,
  type VehicleKind,
} from "@/core/games/battle";
import {
  battleMap,
  findHouse,
  houses,
  houseSize,
  keepOutside,
  mapSize,
  openSpots,
} from "@/core/games/battle-map";
import { isOnRoad, roads } from "@/core/games/battle-roads";
import { keepFromCars, reachCars, vehicleRules } from "@/core/games/battle-vehicles";

const frame = 1 / 60;
const rest: Orders = { moveX: 0, moveY: 0, isFiring: false, isAiming: false, isTouch: false };
const ahead: Orders = { ...rest, moveY: 1 };
const middle = (): number => 0.5;

function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

function run(game: BattleGame, seconds: number, orders: Orders): void {
  for (let step = 0; step < seconds * 60; step += 1) stepBattle(game, orders, frame, middle);
}

function mount(kind: VehicleKind): { game: BattleGame; vehicle: Vehicle } {
  const game = startBattle(middle);
  for (const bot of game.bots) Object.assign(bot, { x: 70, z: 120, thinkIn: Infinity });
  const vehicle = game.vehicles.find((item) => item.kind === kind);
  if (vehicle === undefined) throw new Error(`There is no ${kind}`);
  Object.assign(vehicle, { x: -8, z: 100, yaw: 0 });
  Object.assign(game.player, { x: vehicle.x + 1.8, z: vehicle.z });
  ride(game);
  expect(game.riding).toBe(vehicle);
  return { game, vehicle };
}

describe("the town", () => {
  test("no house, crate, tree or lamp stands on a road, and houses keep apart", () => {
    const { halfWidth, halfDepth } = houseSize;
    const blocked = battleMap.filter(({ x, z, halfWidth: wide, halfDepth: deep }) =>
      roads.some(({ along, at }) =>
        along === "x" ? Math.abs(z - at) < 3.5 + deep : Math.abs(x - at) < 3.5 + wide,
      ),
    );
    expect(blocked).toEqual([]);
    houses.forEach((house, index) => {
      for (const other of houses.slice(index + 1)) {
        const isApart =
          Math.abs(house.x - other.x) > halfWidth * 2 + 1 ||
          Math.abs(house.z - other.z) > halfDepth * 2 + 1;
        expect(isApart).toBe(true);
      }
      for (const crate of battleMap.filter(({ kind }) => kind === "crate")) {
        expect(findHouse(crate.x, crate.z, crate.halfWidth)).toBe(-1);
      }
      expect(Math.abs(house.x) + halfWidth).toBeLessThan(mapSize.halfX);
      expect(Math.abs(house.z) + halfDepth).toBeLessThan(mapSize.halfZ);
    });
  });

  test("every parked vehicle stands free, and a bicycle waits beside each start", () => {
    const { vehicles } = startBattle(middle);
    for (const { kind, x, z } of vehicles.slice(0, -1)) {
      const spot = { x, z };
      keepOutside(spot, vehicleRules[kind].radius);
      expect([kind, spot.x, spot.z]).toEqual([kind, x, z]);
      if (kind === "car") expect(isOnRoad(x, z)).toBe(true);
    }
    for (let seed = 1; seed <= 300; seed += 1) {
      const game = startBattle(createRandom(seed));
      expect(findVehicle(game)).toBeDefined();
      expect(findHouse(game.player.x, game.player.z)).toBe(-1);
    }
    expect(openSpots.length).toBeGreaterThan(60);
  });
});

describe("riding", () => {
  test("a car is faster than a bicycle, and both are faster on the road", () => {
    const speeds = (["car", "bicycle"] as const).map((kind) => {
      const { game, vehicle } = mount(kind);
      run(game, 4, ahead);
      const onRoad = vehicle.speed;
      expect([game.player.x, game.player.z]).toEqual([vehicle.x, vehicle.z]);
      expect(vehicle.z).toBeLessThan(75);
      Object.assign(vehicle, { x: -3, z: 60 });
      expect(isOnRoad(vehicle.x, vehicle.z)).toBe(false);
      vehicle.speed = 0;
      run(game, 1.6, ahead);
      expect(vehicle.speed).toBeLessThan(onRoad);
      return onRoad;
    });
    expect(speeds).toEqual([vehicleRules.car.roadSpeed, vehicleRules.bicycle.roadSpeed]);
  });

  test("steers left and right with the camera, brakes and drives back", () => {
    const { game, vehicle } = mount("car");
    run(game, 1, ahead);
    run(game, 0.3, { ...ahead, moveX: 1 });
    expect(vehicle.yaw).toBeLessThan(0);
    expect(game.player.yaw).toBeCloseTo(vehicle.yaw);
    run(game, 0.8, { ...ahead, moveX: -1 });
    expect(vehicle.yaw).toBeGreaterThan(0);
    vehicle.yaw = 0;
    run(game, 3, { ...rest, moveY: -1 });
    expect(vehicle.speed).toBeCloseTo(-vehicleRules.car.reverse);
  });

  test("a wall stops the car, and it never ends up inside a house", () => {
    const { game, vehicle } = mount("car");
    const house = houses[0] ?? { x: 0, z: 0 };
    Object.assign(vehicle, { x: house.x, z: house.z + 9, yaw: 0, speed: 20 });
    run(game, 2, ahead);
    expect(Math.abs(vehicle.speed)).toBeLessThan(2);
    expect(findHouse(vehicle.x, vehicle.z)).toBe(-1);
  });

  test("the rider cannot shoot, and gets off beside the car", () => {
    const { game, vehicle } = mount("car");
    const { ammo } = readGun(game);
    run(game, 0.5, { ...ahead, isFiring: true });
    expect(readGun(game).ammo).toBe(ammo);
    ride(game);
    expect([game.riding, vehicle.speed]).toEqual([undefined, 0]);
    expect(Math.hypot(game.player.x - vehicle.x, game.player.z - vehicle.z)).toBeCloseTo(1.9);
    expect(findVehicle(game)).toBe(vehicle);
  });

  test("a fast car knocks a bot over; a slow one and a bicycle do not", () => {
    const meet = (kind: VehicleKind, speed: number): number => {
      const { game, vehicle } = mount(kind);
      const bot = game.bots[0];
      if (bot === undefined) throw new Error("There is no bot");
      vehicle.speed = speed;
      Object.assign(bot, { x: vehicle.x, z: vehicle.z - 2.4 });
      run(game, 0.1, rest);
      return game.left;
    };
    expect([meet("car", 15), meet("car", 3), meet("bicycle", 10)]).toEqual([19, 20, 20]);
  });

  test("the rider falls off when the life is over", () => {
    const { game } = mount("bicycle");
    game.player.life = 0;
    stepBattle(game, ahead, frame, middle);
    expect(game.riding).toBeUndefined();
    ride(game);
    expect(game.riding).toBeUndefined();
  });
});

describe("a parked car", () => {
  test("keeps the camera out", () => {
    const { game, vehicle } = mount("car");
    ride(game);
    game.pitch = 0.25;
    for (let away = 2.7; away < 5.5; away += 0.1) {
      Object.assign(game.player, { x: vehicle.x, z: vehicle.z - away, yaw: 0 });
      stepBattle(game, rest, 0, middle);
      const { x, y, z } = game.camera;
      const isInside = Math.abs(x - vehicle.x) < 0.9 && Math.abs(z - vehicle.z) < 2.1 && y < 1.4;
      expect(isInside).toBe(false);
    }
  });

  test("stops bullets and walkers, but not its own driver", () => {
    const { game, vehicle } = mount("car");
    vehicle.yaw = 0.7;
    const from = { x: vehicle.x, y: 1, z: vehicle.z + 10 };
    const way = { x: 0, y: 0, z: -1 };
    expect(reachCars(game, from, way, 20)).toBe(20);
    ride(game);
    expect(reachCars(game, from, way, 20)).toBeLessThan(10);
    expect(reachCars(game, { ...from, y: 1.6 }, way, 20)).toBe(20);

    const walker = { x: vehicle.x + 0.3, z: vehicle.z };
    keepFromCars(walker, 0.45, [vehicle]);
    expect(Math.hypot(walker.x - vehicle.x, walker.z - vehicle.z)).toBeGreaterThan(0.8);
  });
});
