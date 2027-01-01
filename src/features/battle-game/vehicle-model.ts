import {
  BoxGeometry,
  type BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Euler,
  type Material,
  Matrix4,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type Object3D,
  PlaneGeometry,
  TorusGeometry,
} from "three";

import { type BattleGame, bicycleCount, carCount, type Vehicle } from "@/core/games/battle";
import { fieldColors, vehiclePaints } from "@/shared/theme";
import { createSwarmMesh, disposeSwarms, type SwarmMesh } from "@/shared/three/swarm";

import {
  carWheel,
  createCarBody,
  createCarGloss,
  createCarTrim,
  createCarWheel,
} from "./car-model";
import { joinShapes } from "./shapes";
import { box, paint, type Place, tube } from "./tone-shapes";

const bicycleWheel = { radius: 0.36, away: 0.53 } as const;
const steerAngle = 0.5;
const leanAngle = 0.22;

const crank: Place = [0, 0.32, 0.04];
const saddle: Place = [0, 0.88, 0.2];
const head: Place = [0, 0.86, -0.36];
const hub = bicycleWheel.radius;

const createBicycleFrame = (): BufferGeometry =>
  joinShapes([
    tube(crank, saddle, 0.022),
    tube([0, 0.78, 0.17], head, 0.022),
    tube(crank, [0, 0.76, -0.38], 0.026),
    ...[-0.06, 0.06].flatMap((x) => [
      tube(crank, [x, hub, bicycleWheel.away], 0.014),
      tube([0, 0.76, 0.17], [x, hub, bicycleWheel.away], 0.012),
      tube([x * 0.7, 0.76, -0.39], [x, hub, -bicycleWheel.away], 0.016),
    ]),
  ]);

const createBicycleTrim = (): BufferGeometry =>
  joinShapes([
    paint(tube(head, [0, 1.02, -0.32], 0.018), "chrome"),
    paint(tube([-0.29, 1.03, -0.3], [0.29, 1.03, -0.3], 0.016), "chrome"),
    ...[-1, 1].map((side) =>
      paint(tube([side * 0.29, 1.03, -0.3], [side * 0.27, 1.01, -0.16], 0.022), "tyre"),
    ),
    paint(box([0.15, 0.06, 0.27], [0, 0.92, 0.2]), "tyre"),
    paint(
      new CylinderGeometry(0.09, 0.09, 0.02, 14).rotateZ(Math.PI / 2).translate(0.05, 0.32, 0.04),
      "chrome",
    ),
    paint(box([0.1, 0.03, 0.09], [0.13, 0.17, 0.04]), "tyre"),
    paint(box([0.1, 0.03, 0.09], [-0.13, 0.47, 0.04]), "tyre"),
    paint(box([0.05, 0.05, 0.05], [0, 0.93, -0.42]), "lampLight"),
  ]);

const createBicycleWheel = (): BufferGeometry =>
  joinShapes([
    paint(
      new TorusGeometry(bicycleWheel.radius - 0.025, 0.025, 6, 24).rotateY(Math.PI / 2),
      "tyre",
    ),
    ...Array.from({ length: 6 }, (_, index) =>
      paint(
        new BoxGeometry(0.008, bicycleWheel.radius * 2 - 0.05, 0.008).rotateX(
          (index / 6) * Math.PI,
        ),
        "chrome",
      ),
    ),
  ]);

export interface Vehicles {
  readonly parts: readonly Object3D[];
  readonly draw: (game: BattleGame) => void;
  readonly dispose: () => void;
}

export function createVehicles(): Vehicles {
  const trim = new MeshLambertMaterial({ vertexColors: true });
  const part = (shape: BufferGeometry, material: Material, count: number): SwarmMesh =>
    createSwarmMesh(shape, material, count);
  const shade = new MeshBasicMaterial({
    color: fieldColors.tyre,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  });
  const flat = (width: number, length: number): BufferGeometry =>
    new PlaneGeometry(width, length).rotateX(-Math.PI / 2).translate(0, 0.06, 0);
  const car = {
    body: part(
      createCarBody(),
      new MeshPhysicalMaterial({
        metalness: 0.35,
        roughness: 0.42,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        side: DoubleSide,
      }),
      carCount,
    ),
    gloss: part(
      createCarGloss(),
      new MeshStandardMaterial({
        vertexColors: true,
        metalness: 0.5,
        roughness: 0.1,
        side: DoubleSide,
      }),
      carCount,
    ),
    trim: part(createCarTrim(), trim, carCount),
    shade: part(flat(1.95, 4.3), shade, carCount),
    wheels: part(createCarWheel(), trim, carCount * 4),
  };
  const bicycle = {
    body: part(createBicycleFrame(), new MeshLambertMaterial(), bicycleCount),
    trim: part(createBicycleTrim(), trim, bicycleCount),
    shade: part(flat(0.3, 1.6), shade, bicycleCount),
    wheels: part(createBicycleWheel(), trim, bicycleCount * 2),
  };
  const parts = [...Object.values(car), ...Object.values(bicycle)];
  const place = new Matrix4();
  const wheel = new Matrix4();
  const turn = new Euler(0, 0, 0, "YXZ");
  const color = new Color();

  for (const { body } of [car, bicycle]) {
    for (let index = 0; index < body.count; index += 1) {
      body.setColorAt(index, color.set(vehiclePaints[index % vehiclePaints.length] ?? "white"));
    }
  }

  const putWheel = (
    mesh: SwarmMesh,
    index: number,
    [x, y, z]: Place,
    { steer, travelled }: Vehicle,
  ): void => {
    turn.set(-travelled / y, z < 0 ? steer * steerAngle : 0, 0);
    wheel.makeRotationFromEuler(turn).setPosition(x, y, z).premultiply(place);
    mesh.setMatrixAt(index, wheel);
  };

  const drawVehicle = (vehicle: Vehicle, index: number): void => {
    const { kind, x, z, yaw, speed, steer } = vehicle;
    const isCar = kind === "car";
    const model = isCar ? car : bicycle;
    model.shade.setMatrixAt(index, place.makeRotationY(yaw).setPosition(x, 0, z));
    turn.set(0, yaw, isCar ? 0 : steer * leanAngle * Math.min(1, Math.abs(speed) / 6));
    place.makeRotationFromEuler(turn).setPosition(x, 0, z);
    model.body.setMatrixAt(index, place);
    model.trim.setMatrixAt(index, place);
    if (isCar) car.gloss.setMatrixAt(index, place);
    if (!isCar) {
      const { radius, away } = bicycleWheel;
      putWheel(model.wheels, index * 2, [0, radius, -away], vehicle);
      putWheel(model.wheels, index * 2 + 1, [0, radius, away], vehicle);
      return;
    }
    const { side, radius, away } = carWheel;
    putWheel(model.wheels, index * 4, [-side, radius, -away], vehicle);
    putWheel(model.wheels, index * 4 + 1, [side, radius, -away], vehicle);
    putWheel(model.wheels, index * 4 + 2, [-side, radius, away], vehicle);
    putWheel(model.wheels, index * 4 + 3, [side, radius, away], vehicle);
  };

  let drawn: BattleGame | undefined;
  let wasRiding = false;

  return {
    parts,
    draw: (game) => {
      const isRiding = game.riding !== undefined;
      if (drawn === game && !isRiding && !wasRiding) return;
      let cars = 0;
      let bicycles = 0;
      for (const vehicle of game.vehicles) {
        if (vehicle.kind === "car") {
          drawVehicle(vehicle, cars);
          cars += 1;
        } else {
          drawVehicle(vehicle, bicycles);
          bicycles += 1;
        }
      }
      for (const mesh of parts) mesh.instanceMatrix.needsUpdate = true;
      drawn = game;
      wasRiding = isRiding;
    },
    dispose: () => {
      disposeSwarms(parts);
    },
  };
}
