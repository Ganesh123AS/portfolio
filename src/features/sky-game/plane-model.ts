import {
  BoxGeometry,
  type BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  Group,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshPhongMaterial,
  SphereGeometry,
  TorusGeometry,
} from "three";

import { barrelGap, flight, readGun } from "@/core/games/sky-runner";
import type { ThemeColors } from "@/shared/theme";

export const planeSteps = {
  sweptWings: 3,
  engines: 5,
  fins: 7,
  winglets: 9,
  ring: flight.maxPower,
} as const;

const mostBarrels = 5;
const quarter = Math.PI / 2;

export interface PlaneModel {
  readonly group: Group;
  readonly upgrade: (power: number) => void;
  readonly animate: (power: number, distance: number, isBlinking: boolean) => void;
  readonly dispose: () => void;
}

interface WingShape {
  readonly span: number;
  readonly root: number;
  readonly tip: number;
  readonly sweep: number;
}

function createWing({ span, root, tip, sweep }: WingShape): BufferGeometry {
  const geometry = new BoxGeometry(span, 0.06, root).translate(span / 2, 0, 0);
  const position = geometry.getAttribute("position");
  for (let index = 0; index < position.count; index += 1) {
    if (position.getX(index) < span / 2) continue;
    position.setZ(index, position.getZ(index) * (tip / root) + sweep);
    position.setY(index, position.getY(index) * 0.4);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function createPlane(colors: ThemeColors): PlaneModel {
  const hull = new MeshPhongMaterial({ color: colors.plateSoft, shininess: 60 });
  const wing = new MeshPhongMaterial({
    color: colors.panel,
    emissive: colors.engrave,
    emissiveIntensity: 0,
    shininess: 40,
  });
  const glass = new MeshPhongMaterial({ color: colors.plateInk, shininess: 120 });
  const fire = new MeshBasicMaterial({ color: colors.stamp });
  const energy = new MeshBasicMaterial({ color: colors.engrave });
  const materials = [hull, wing, glass, fire, energy];
  const geometries = new Set<BufferGeometry>();
  const group = new Group();

  const add = (parent: Group, geometry: BufferGeometry, material: Material): Mesh => {
    geometries.add(geometry);
    const mesh = new Mesh(geometry, material);
    parent.add(mesh);
    return mesh;
  };
  const addPart = (): Group => {
    const part = new Group();
    group.add(part);
    return part;
  };
  const addPair = (
    parent: Group,
    geometry: BufferGeometry,
    material: Material,
    x: number,
    y: number,
    z: number,
    roll = 0,
  ): void => {
    for (const side of [1, -1]) {
      const mesh = add(parent, geometry, material);
      mesh.position.set(x * side, y, z);
      mesh.rotation.z = roll * side;
      mesh.scale.x = side;
    }
  };

  const body = addPart();
  add(body, new CylinderGeometry(0.17, 0.25, 1.1, 12).rotateX(quarter), hull).position.z = 0.25;
  add(body, new ConeGeometry(0.25, 0.8, 12).rotateX(-quarter), hull).position.z = -0.7;
  const canopy = add(body, new SphereGeometry(0.17, 12, 8), glass);
  canopy.scale.set(0.8, 0.8, 1.9);
  canopy.position.set(0, 0.17, -0.22);
  addPair(body, createWing({ span: 0.5, root: 0.3, tip: 0.2, sweep: 0.12 }), wing, 0.1, 0.02, 0.68);

  const straightWings = addPart();
  const straight = createWing({ span: 0.85, root: 0.5, tip: 0.4, sweep: 0.04 });
  addPair(straightWings, straight, wing, 0.15, -0.03, 0.1);

  const sweptWings = addPart();
  const swept = createWing({ span: 1.25, root: 0.85, tip: 0.24, sweep: 0.5 });
  addPair(sweptWings, swept, wing, 0.15, -0.03, 0);

  const tail = createWing({ span: 0.5, root: 0.42, tip: 0.22, sweep: 0.18 });
  const singleFin = addPart();
  const fin = add(singleFin, tail, wing);
  fin.position.set(0, 0.1, 0.6);
  fin.rotation.z = quarter;

  const fins = addPart();
  addPair(fins, tail, wing, 0.16, 0.1, 0.6, 1.05);
  const canard = createWing({ span: 0.42, root: 0.26, tip: 0.1, sweep: 0.16 });
  addPair(fins, canard, wing, 0.16, 0.02, -0.62);

  const engines = addPart();
  const engine = new CylinderGeometry(0.12, 0.14, 0.75, 10).rotateX(quarter);
  addPair(engines, engine, hull, 0.52, -0.12, 0.3);

  const winglets = addPart();
  const winglet = createWing({ span: 0.34, root: 0.3, tip: 0.14, sweep: 0.14 });
  addPair(winglets, winglet, energy, 1.38, -0.03, 0.5, 1.25);

  const ring = add(group, new TorusGeometry(0.62, 0.025, 6, 32), energy);
  ring.position.z = 0.85;

  const flameShape = new ConeGeometry(0.11, 0.7, 8).rotateX(quarter).translate(0, 0, 0.35);
  const mainFlame = add(group, flameShape, fire);
  mainFlame.position.z = 0.8;
  const sideFlames = [0.52, -0.52].map((x) => {
    const flame = add(engines, flameShape, fire);
    flame.position.set(x, -0.12, 0.67);
    return flame;
  });

  const barrelShape = new CylinderGeometry(0.035, 0.035, 0.6, 6).rotateX(quarter);
  const barrels = Array.from({ length: mostBarrels }, () => add(group, barrelShape, glass));

  return {
    group,
    upgrade: (power) => {
      const hasSweptWings = power >= planeSteps.sweptWings;
      const hasFins = power >= planeSteps.fins;
      straightWings.visible = !hasSweptWings;
      sweptWings.visible = hasSweptWings;
      engines.visible = power >= planeSteps.engines;
      singleFin.visible = !hasFins;
      fins.visible = hasFins;
      winglets.visible = power >= planeSteps.winglets;
      ring.visible = power >= planeSteps.ring;
      wing.emissiveIntensity = power * 0.03;
      const count = readGun(power).barrels;
      barrels.forEach((barrel, index) => {
        barrel.visible = index < count;
        barrel.position.set((index - (count - 1) / 2) * barrelGap, -0.14, -0.55);
      });
    },
    animate: (power, distance, isBlinking) => {
      const length = 0.5 + power * 0.09 + Math.sin(distance * 1.7) * 0.12;
      mainFlame.scale.z = length;
      for (const flame of sideFlames) flame.scale.z = length * 0.8;
      ring.scale.setScalar(1 + Math.sin(distance * 0.12) * 0.08);
      hull.wireframe = isBlinking;
    },
    dispose: () => {
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) material.dispose();
    },
  };
}
