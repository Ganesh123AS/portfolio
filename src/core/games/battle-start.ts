import { type GunName, gunNames, loadGun } from "./battle-guns";
import { placeSupplies } from "./battle-bag";
import { botCount } from "./battle-levels";
import { findHouse, type Spot, openSpots, houses } from "./battle-map";
import { closePanes } from "./battle-openings";
import { placeCamera } from "./battle-player";
import { firstMagazines } from "./battle-return";
import {
  type Soldier,
  type BattleGame,
  yawTowards,
  createPoint,
  tracerCount,
  puffCount,
} from "./battle-state";
import { parkVehicles } from "./battle-vehicles";
import { openZone } from "./battle-zone";
import { type Difficulty, type Random } from "./games";
import { fullLife } from "./life";
import { shuffle } from "./shuffle";

const groundMagazines = 2;

const botLoot = { magazines: 1, life: 30 } as const;

const houseLoot = { magazines: 2, life: 0 } as const;

const botGap = 13;

const safeStart = 30;

const startRoom = 3;

const pickGun = (index: number): GunName => gunNames[index % gunNames.length] ?? "m416";

function createSoldier({ x, z }: Readonly<Spot>, yaw: number, gun: GunName): Soldier {
  return { x, y: 0, z, yaw, life: fullLife, stride: 0, isMoving: false, fallenFor: 0, gun };
}

function spreadBots(
  spots: readonly Readonly<Spot>[],
  start: Readonly<Spot>,
): readonly Readonly<Spot>[] {
  const far = spots.filter(({ x, z }) => Math.hypot(x - start.x, z - start.z) > safeStart);
  const chosen: Readonly<Spot>[] = [];
  for (const spot of far) {
    if (chosen.every(({ x, z }) => Math.hypot(x - spot.x, z - spot.z) > botGap)) chosen.push(spot);
  }
  const others = far.filter((spot) => !chosen.includes(spot));
  return [...chosen, ...others].slice(0, botCount);
}

export function startBattle(random: Random, difficulty: Difficulty = "medium"): BattleGame {
  const spots = shuffle(openSpots, random);
  const start = spots.find(({ x, z }) => Math.abs(z) > 70 && findHouse(x, z, startRoom) < 0) ?? {
    x: 0,
    z: 112,
  };
  const places = spreadBots(spots, start);
  const game: BattleGame = {
    difficulty,
    player: createSoldier(start, yawTowards(-start.x, -start.z), "m416"),
    bots: places.map((spot, index) => ({
      ...createSoldier(spot, random() * Math.PI * 2, pickGun(index)),
      goalX: spot.x,
      goalZ: spot.z,
      lastX: spot.x,
      lastZ: spot.z,
      thinkIn: random() * 0.5,
      detourFor: 0,
      returnIn: 0,
      hasReturned: false,
      alertFor: 0,
      seenFor: 0,
      isSeeing: false,
      foe: undefined,
      aimHeight: 0,
      threat: undefined,
      coverFor: 0,
      coverAgainIn: 0,
      calmFor: 0,
      medkits: 1,
      shootIn: 0,
      shownFor: 0,
      side: random() < 0.5 ? -1 : 1,
    })),
    zone: openZone(),
    camera: createPoint(),
    tracers: Array.from({ length: tracerCount }, () => ({
      from: createPoint(),
      to: createPoint(),
      left: 0,
      isFromBot: false,
    })),
    puffs: Array.from({ length: puffCount }, () => ({ ...createPoint(), left: 0 })),
    loot: [
      ...places.map(() => ({ x: 0, y: 0, z: 0, ...botLoot, isThere: false, backIn: 0 })),
      ...houses.map(({ x, z }) => ({ x, y: 0, z, ...houseLoot, isThere: true, backIn: 0 })),
    ],
    pitch: -0.06,
    nextTracer: 0,
    nextPuff: 0,
    isAiming: false,
    isTouch: false,
    groundGuns: [
      ...places.map((_, index) => ({
        x: 0,
        y: 0,
        z: 0,
        gun: loadGun(pickGun(index), 1),
        isThere: false,
      })),
      ...houses.map(({ x, z }, index) => ({
        x: x + 2.4,
        y: 0,
        z,
        gun: loadGun(pickGun(index + 1), groundMagazines),
        isThere: true,
      })),
    ],
    guns: [loadGun("m416", firstMagazines)],
    vehicles: parkVehicles(start),
    riding: undefined,
    panes: closePanes(),
    isSprinting: false,
    isAirborne: false,
    rise: 0,
    leftFrom: 0,
    supplies: placeSupplies(),
    bagLevel: 1,
    medkits: 0,
    drinks: 0,
    slot: 0,
    switchFor: 0,
    isScoped: false,
    scopeStep: 0,
    zoom: 1,
    lootTaken: 0,
    lastLoot: houseLoot,
    reloadFor: 0,
    shootIn: 0,
    left: botCount,
    heads: 0,
    kills: 0,
    clock: 0,
    returnIn: 0,
    hasReturned: false,
    shotsLanded: 0,
    hits: 0,
    lastDamage: 0,
    outsideFor: 0,
    endFor: 0,
    isWon: false,
    isOver: false,
  };
  placeCamera(game);
  return game;
}
