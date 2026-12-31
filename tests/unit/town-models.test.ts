import { Euler, type InstancedMesh, Matrix4, Vector3 } from "three";
import { expect, test } from "vitest";

import { bicycleCount, carCount, ride, startBattle } from "@/core/games/battle";
import {
  createAsphalt,
  createLampLights,
  createLampPosts,
  createMarks,
  createPavement,
} from "@/features/battle-game/road-model";
import { createVehicles } from "@/features/battle-game/vehicle-model";
import { themes } from "@/shared/theme";

test("the marks lie above the asphalt, the asphalt above the pavement", () => {
  const heights = [createPavement(), createAsphalt(), createMarks()].map((shape) => {
    shape.computeBoundingBox();
    return shape.boundingBox?.max.y ?? 0;
  });
  expect(heights).toEqual([...new Set(heights)].sort((first, second) => first - second));
  expect(createLampPosts().getAttribute("position").count).toBeGreaterThan(100);
  expect(createLampLights().getAttribute("position").count).toBeGreaterThan(100);
});

test("a car has the size the rules use, and its model follows the one that is driven", () => {
  const vehicles = createVehicles(themes.dark);
  const game = startBattle(() => 0.5);
  const [car] = game.vehicles;
  const body = vehicles.parts.find(
    (part): part is InstancedMesh =>
      "isInstancedMesh" in part && "count" in part && part.count === carCount,
  );
  if (car === undefined || body === undefined) throw new Error("There is no car");
  body.geometry.computeBoundingBox();
  const size = body.geometry.boundingBox?.getSize(new Vector3()) ?? new Vector3();
  expect(size.z).toBeGreaterThan(4);
  expect(size.z).toBeLessThan(4.5);
  expect(size.x).toBeLessThan(2.2);

  const place = new Matrix4();
  const readX = (): number => {
    vehicles.draw(game);
    body.getMatrixAt(0, place);
    return place.elements[12];
  };
  expect(readX()).toBeCloseTo(car.x);
  Object.assign(game.player, { x: car.x + 2, z: car.z });
  ride(game);
  car.x += 5;
  expect(readX()).toBeCloseTo(car.x);
  game.riding = undefined;
  car.x += 1;
  expect(readX()).toBeCloseTo(car.x);
  car.x += 1;
  expect(readX()).toBeCloseTo(car.x - 1);
  vehicles.dispose();
});

test("a bicycle stands upright again after the rider gets off in a turn", () => {
  const vehicles = createVehicles(themes.dark);
  const game = startBattle(() => 0.5);
  const bicycle = game.vehicles.at(-1);
  const frames = vehicles.parts.filter(
    (part): part is InstancedMesh =>
      "isInstancedMesh" in part && "count" in part && part.count === bicycleCount,
  );
  const [frame] = frames;
  if (bicycle === undefined || frame === undefined) throw new Error("There is no bicycle");
  const place = new Matrix4();
  const readLean = (): number => {
    vehicles.draw(game);
    frame.getMatrixAt(bicycleCount - 1, place);
    return new Euler(0, 0, 0, "YXZ").setFromRotationMatrix(place).z;
  };
  ride(game);
  expect(game.riding).toBe(bicycle);
  Object.assign(bicycle, { speed: 8, steer: 1 });
  expect(readLean()).toBeGreaterThan(0.1);
  ride(game);
  expect(readLean()).toBeCloseTo(0);
  vehicles.dispose();
});
