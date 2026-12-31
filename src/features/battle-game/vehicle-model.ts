import {
  BoxGeometry,
  type BufferGeometry,
  Color,
  CylinderGeometry,
  Euler,
  ExtrudeGeometry,
  Float32BufferAttribute,
  type Material,
  Matrix4,
  MeshBasicMaterial,
  MeshLambertMaterial,
  type Object3D,
  PlaneGeometry,
  Quaternion,
  Shape,
  TorusGeometry,
  Vector3,
} from "three";

import { type BattleGame, bicycleCount, carCount, type Vehicle } from "@/core/games/battle";
import { fieldColors, type ThemeColors, vehiclePaints } from "@/shared/theme";
import { createSwarmMesh, disposeSwarms, type SwarmMesh } from "@/shared/three/swarm";

import { joinShapes } from "./shapes";

type Tone = "tyre" | "glass" | "chrome" | "lampLight" | "tailLight";
type Place = readonly [x: number, y: number, z: number];

const carWheel = { radius: 0.34, side: 0.8, away: 1.3 } as const;
const bicycleWheel = { radius: 0.36, away: 0.53 } as const;
const steerAngle = 0.5;
const leanAngle = 0.22;
const toneColor = new Color();
const up = new Vector3(0, 1, 0);

function paint(shape: BufferGeometry, tone: Tone): BufferGeometry {
  toneColor.set(fieldColors[tone]);
  const flat = shape.index === null ? shape : shape.toNonIndexed();
  const colors = Array.from({ length: flat.getAttribute("position").count }, () =>
    toneColor.toArray(),
  ).flat();
  return flat.setAttribute("color", new Float32BufferAttribute(colors, 3));
}

const box = (size: Place, [x, y, z]: Place): BufferGeometry =>
  new BoxGeometry(...size).translate(x, y, z).toNonIndexed();

function tube(from: Place, to: Place, radius: number): BufferGeometry {
  const start = new Vector3(...from);
  const way = new Vector3(...to).sub(start);
  const turn = new Quaternion().setFromUnitVectors(up, way.clone().normalize());
  return new CylinderGeometry(radius, radius, way.length(), 8)
    .applyQuaternion(turn)
    .translate(...start.addScaledVector(way, 0.5).toArray())
    .toNonIndexed();
}

function pressPanel(outline: Shape, width: number, bevel: number): BufferGeometry {
  const depth = width - bevel * 2;
  return new ExtrudeGeometry(outline, {
    depth,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 3,
    curveSegments: 14,
  })
    .translate(0, 0, -depth / 2)
    .rotateY(Math.PI / 2);
}

const outlineOf = (points: readonly (readonly [number, number])[]): Shape => {
  const shape = new Shape();
  points.forEach(([along, high], index) => {
    if (index === 0) shape.moveTo(along, high);
    else shape.lineTo(along, high);
  });
  return shape;
};

function createCarBody(): BufferGeometry {
  const { away, radius } = carWheel;
  const arch = radius + 0.08;
  const side = new Shape();
  side.moveTo(-2.02, 0.32);
  side.lineTo(-2.05, 0.82);
  side.quadraticCurveTo(-2, 0.94, -1.8, 0.95);
  side.lineTo(0.8, 0.93);
  side.quadraticCurveTo(1.6, 0.88, 1.95, 0.72);
  side.quadraticCurveTo(2.06, 0.6, 2.04, 0.32);
  side.lineTo(away + arch, 0.32);
  side.absarc(away, 0.32, arch, 0, Math.PI, false);
  side.lineTo(-away + arch, 0.32);
  side.absarc(-away, 0.32, arch, 0, Math.PI, false);
  side.closePath();
  const roof = outlineOf([
    [-1.12, 1.4],
    [-1, 1.47],
    [0.15, 1.48],
    [0.3, 1.41],
  ]);
  return joinShapes([
    pressPanel(side, 1.78, 0.07),
    pressPanel(roof, 1.44, 0.04),
    box([1.46, 0.5, 0.09], [0, 1.18, 0.4]),
    ...[-1, 1].map((edge) => box([0.16, 0.12, 0.2], [edge * 0.96, 1.02, -0.62])),
  ]);
}

function createCarTrim(): BufferGeometry {
  const cabin = outlineOf([
    [-1.68, 0.9],
    [-1.12, 1.42],
    [0.3, 1.42],
    [0.98, 0.9],
  ]);
  return joinShapes([
    paint(pressPanel(cabin, 1.42, 0.05), "glass"),
    paint(box([1.7, 0.16, 0.14], [0, 0.4, -2.06]), "tyre"),
    paint(box([1.7, 0.16, 0.14], [0, 0.4, 2.06]), "tyre"),
    paint(box([0.7, 0.14, 0.06], [0, 0.6, -2.08]), "tyre"),
    paint(box([0.46, 0.12, 0.04], [0, 0.6, 2.12]), "chrome"),
    paint(box([1.5, 0.08, 2.1], [0, 0.28, 0]), "tyre"),
    ...[-1, 1].flatMap((edge) => [
      paint(box([0.36, 0.14, 0.1], [edge * 0.62, 0.64, -2.03]), "lampLight"),
      paint(box([0.36, 0.14, 0.08], [edge * 0.62, 0.72, 2.09]), "tailLight"),
      ...[0.12, -0.85].map((z) => paint(box([0.04, 0.04, 0.2], [edge * 0.9, 0.8, z]), "chrome")),
    ]),
  ]);
}

function createCarWheel(): BufferGeometry {
  const { radius } = carWheel;
  const disc = (size: number, width: number): BufferGeometry =>
    new CylinderGeometry(size, size, width, 20).rotateZ(Math.PI / 2);
  const spokes = Array.from({ length: 5 }, (_, index) =>
    paint(
      new BoxGeometry(0.25, 0.2, 0.05).translate(0, 0.11, 0).rotateX((index / 5) * Math.PI * 2),
      "chrome",
    ),
  );
  return joinShapes([
    paint(disc(radius, 0.22), "tyre"),
    paint(disc(0.06, 0.26), "chrome"),
    ...spokes,
  ]);
}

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

export function createVehicles(colors: ThemeColors): Vehicles {
  const trim = new MeshLambertMaterial({ vertexColors: true });
  const part = (shape: BufferGeometry, material: Material, count: number): SwarmMesh =>
    createSwarmMesh(shape, material, count);
  const shade = new MeshBasicMaterial({
    color: colors.plateInk,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  });
  const flat = (width: number, length: number): BufferGeometry =>
    new PlaneGeometry(width, length).rotateX(-Math.PI / 2).translate(0, 0.06, 0);
  const car = {
    body: part(createCarBody(), new MeshLambertMaterial(), carCount),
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
