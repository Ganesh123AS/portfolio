import {
  type BufferGeometry,
  CircleGeometry,
  Color,
  CylinderGeometry,
  Euler,
  type Material,
  Matrix4,
  MeshBasicMaterial,
  MeshLambertMaterial,
  type Object3D,
  Quaternion,
  SphereGeometry,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { type BattleGame, headHeight, type Soldier } from "@/core/games/battle";
import { type GunName, gunNames } from "@/core/games/battle-guns";
import { botCount } from "@/core/games/battle-levels";
import { fieldColors, type ThemeColors } from "@/shared/theme";
import { createSwarmMesh, disposeSwarms, type SwarmMesh } from "@/shared/three/swarm";

import { createGun } from "./gun-model";
import { tint } from "./house-model";
import { joinShapes } from "./shapes";
import { createOwnTrooper, gunShift } from "./trooper-model";

const soldierCount = botCount + 1;
const hipHeight = 0.82;
const fallTime = 0.45;
const restTime = 4;
const sinkTime = 1;
const closestView = 0.95;
const longestStep = 0.1;
const saddleLift = 0.14;
const pedalReach = 0.45;
const thighLift = 0.75;

function box(
  width: number,
  height: number,
  depth: number,
  x: number,
  y: number,
  z: number,
): BufferGeometry {
  const radius = Math.min(width, height, depth) * 0.3;
  return mergeVertices(new RoundedBoxGeometry(width, height, depth, 2, radius)).translate(x, y, z);
}

type Place = readonly [number, number, number];

const ball = (radius: number, x: number, y: number, z: number): BufferGeometry =>
  new SphereGeometry(radius, 12, 8).translate(x, y, z);

function limb(from: Place, to: Place, startRadius: number, endRadius: number): BufferGeometry {
  const start = new Vector3(...from);
  const along = new Vector3(...to).sub(start);
  const shape = new CylinderGeometry(endRadius, startRadius, along.length(), 10);
  shape.applyQuaternion(
    new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), along.clone().normalize()),
  );
  const middle = along.multiplyScalar(0.5).add(start);
  return shape.translate(middle.x, middle.y, middle.z);
}

const arm = (shoulder: Place, elbow: Place, hand: Place): BufferGeometry[] => [
  ball(0.095, ...shoulder),
  limb(shoulder, elbow, 0.085, 0.065),
  ball(0.065, ...elbow),
  limb(elbow, hand, 0.062, 0.048),
];

const createBody = (): BufferGeometry =>
  joinShapes([
    new CylinderGeometry(0.25, 0.19, 0.56, 14).scale(1, 1, 0.62).translate(0, 1.16, 0),
    new CylinderGeometry(0.19, 0.2, 0.14, 14).scale(1, 1, 0.68).translate(0, 0.85, 0),
    ...arm([-0.26, 1.38, 0], [-0.27, 1.19, -0.27], [-0.09, 1.34, -0.56]),
    ...arm([0.26, 1.38, 0], [0.37, 1.16, -0.13], [0.25, 1.34, -0.39]),
  ]);

const createSkin = (): BufferGeometry =>
  joinShapes([
    new SphereGeometry(0.135, 18, 14).scale(1, 1.18, 1.05).translate(0, headHeight - 0.03, 0),
    limb([0, 1.42, 0], [0, 1.52, 0], 0.075, 0.065),
    ball(0.028, 0, headHeight - 0.045, -0.145),
    ball(0.03, -0.135, headHeight - 0.03, 0),
    ball(0.03, 0.135, headHeight - 0.03, 0),
    ball(0.058, -0.08, 1.35, -0.6),
    ball(0.058, 0.24, 1.35, -0.42),
  ]);

const createArmour = (): BufferGeometry =>
  joinShapes([
    new CylinderGeometry(0.265, 0.22, 0.4, 14).scale(1, 1, 0.7).translate(0, 1.19, 0),
    box(0.34, 0.42, 0.17, 0, 1.2, 0.24),
    new SphereGeometry(0.185, 18, 9, 0, Math.PI * 2, 0, Math.PI * 0.52).translate(
      0,
      headHeight + 0.01,
      0,
    ),
    new CylinderGeometry(0.192, 0.2, 0.03, 18).translate(0, headHeight, 0),
  ]);

const createGear = (): BufferGeometry =>
  joinShapes([
    new CylinderGeometry(0.205, 0.205, 0.07, 14).scale(1, 1, 0.68).translate(0, 0.92, 0),
    ...[-0.12, 0, 0.12].map((x) => box(0.09, 0.13, 0.07, x, 1.07, -0.185)),
    ...[-0.14, 0.14].map((x) => box(0.06, 0.3, 0.02, x, 1.29, -0.182)),
    box(0.26, 0.1, 0.21, 0, 1.46, 0.24),
    ball(0.02, -0.052, headHeight, -0.135),
    ball(0.02, 0.052, headHeight, -0.135),
  ]);

const createLeg = (side: number, cloth: Color, boot: Color): BufferGeometry => {
  const x = side * 0.115;
  return joinShapes([
    tint(limb([x, 0, 0], [x, -0.39, -0.015], 0.115, 0.085), cloth),
    tint(ball(0.085, x, -0.39, -0.015), cloth),
    tint(limb([x, -0.39, -0.015], [x, -0.68, 0], 0.085, 0.07), cloth),
    tint(limb([x, -0.62, 0], [x, -0.76, 0], 0.082, 0.09), boot),
    tint(box(0.17, 0.1, 0.3, x, -0.765, -0.06), boot),
  ]);
};

export interface Squad {
  readonly parts: readonly Object3D[];
  readonly draw: (game: BattleGame) => void;
  readonly dispose: () => void;
}

export function createSquad(colors: ThemeColors): Squad {
  const part = (geometry: BufferGeometry, material: Material): SwarmMesh =>
    createSwarmMesh(geometry, material, soldierCount);
  const cloth = new MeshLambertMaterial({ color: colors.plateSoft });
  const trousers = new MeshLambertMaterial({ vertexColors: true });
  const clothColor = new Color(colors.hold);
  const bootColor = new Color(fieldColors.tyre);
  const body = part(createBody(), cloth);
  const skin = part(createSkin(), new MeshLambertMaterial({ color: fieldColors.skin }));
  const armour = part(createArmour(), new MeshLambertMaterial({ color: colors.onPanel }));
  const gear = part(createGear(), new MeshLambertMaterial({ color: fieldColors.gunDark }));
  const steel = new MeshLambertMaterial({ vertexColors: true });
  const guns = gunNames.map((name) => part(createGun(name).translate(0.2, 1.42, -0.48), steel));
  const gunsShown: Record<GunName, number> = { m416: 0, awm: 0, groza: 0, s12k: 0 };
  const leftLeg = part(createLeg(-1, clothColor, bootColor), trousers);
  const rightLeg = part(createLeg(1, clothColor, bootColor), trousers);
  const shade = part(
    new CircleGeometry(0.55, 18).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({
      color: colors.plateInk,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    }),
  );
  const people = [body, skin, armour, gear, leftLeg, rightLeg];
  const parts = [...people, shade, ...guns];
  const trooper = createOwnTrooper(colors.panel);
  let real: Soldier | undefined;
  let drawnAt = performance.now();
  let seconds = 0;
  let shades = 0;
  const shift = new Matrix4().makeTranslation(...gunShift);
  const place = new Matrix4();
  const swing = new Matrix4();
  const turn = new Euler(0, 0, 0, "YXZ");
  const ownColor = new Color(colors.panel);
  const botColor = new Color(colors.stamp);
  let shown = 0;

  const drawSoldier = (soldier: Soldier, color: Color, isCycling = false): void => {
    const { x, y, z, yaw, stride, isMoving, fallenFor, gun } = soldier;
    const isDown = soldier.life === 0;
    const sunk = isDown ? Math.max(0, fallenFor - restTime) / sinkTime : 0;
    if (sunk >= 1) return;
    turn.set(isDown ? (Math.min(1, fallenFor / fallTime) * Math.PI) / 2 : 0, yaw, 0);
    place
      .makeRotationFromEuler(turn)
      .setPosition(x, y + (isDown ? 0.16 : isCycling ? saddleLift : 0) - sunk * 0.6, z);
    const isReal = soldier === real;
    if (!isDown && !isCycling) {
      swing.copy(place);
      if (isReal) swing.multiply(shift);
      guns[gunNames.indexOf(gun)]?.setMatrixAt(gunsShown[gun], swing);
      gunsShown[gun] += 1;
    }
    if (isReal) {
      trooper.pose(soldier, place, seconds);
      place.makeTranslation(x, y + 0.02 - sunk, z);
      shade.setMatrixAt(shades, place);
      shades += 1;
      return;
    }
    body.setMatrixAt(shown, place);
    skin.setMatrixAt(shown, place);
    armour.setMatrixAt(shown, place);
    gear.setMatrixAt(shown, place);
    armour.setColorAt(shown, color);
    const lift = isCycling ? thighLift : 0;
    const swinging = isCycling ? pedalReach : isMoving ? 0.6 : 0;
    const step = Math.sin(stride) * swinging;
    swing
      .makeRotationX(lift + step)
      .setPosition(0, hipHeight, 0)
      .premultiply(place);
    leftLeg.setMatrixAt(shown, swing);
    swing
      .makeRotationX(lift - step)
      .setPosition(0, hipHeight, 0)
      .premultiply(place);
    rightLeg.setMatrixAt(shown, swing);
    place.makeTranslation(x, y + 0.02 - sunk, z);
    shade.setMatrixAt(shades, place);
    shades += 1;
    shown += 1;
  };

  return {
    parts: [...parts, trooper.group],
    draw: ({ player, bots, camera, riding }) => {
      const now = performance.now();
      seconds = Math.min(longestStep, Math.max(0, (now - drawnAt) / 1000));
      drawnAt = now;
      shown = 0;
      shades = 0;
      for (const name of gunNames) gunsShown[name] = 0;
      const distance = Math.hypot(
        camera.x - player.x,
        camera.y - player.y - headHeight,
        camera.z - player.z,
      );
      const isPlayerShown = distance > closestView && riding?.kind !== "car";
      real = isPlayerShown && riding === undefined && trooper.isReady() ? player : undefined;
      if (real === undefined) trooper.hide();
      if (isPlayerShown) {
        drawSoldier(player, ownColor, riding !== undefined);
      }
      for (const bot of bots) drawSoldier(bot, botColor);
      for (const mesh of people) mesh.count = shown;
      shade.count = shades;
      gunNames.forEach((name, index) => {
        const mesh = guns[index];
        if (mesh !== undefined) mesh.count = gunsShown[name];
      });
      for (const mesh of parts) mesh.instanceMatrix.needsUpdate = true;
      if (armour.instanceColor !== null) armour.instanceColor.needsUpdate = true;
    },
    dispose: () => {
      disposeSwarms(parts);
      trooper.dispose();
    },
  };
}
