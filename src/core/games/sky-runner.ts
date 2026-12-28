import type { Random } from "./games";

export const flight = {
  halfWidth: 7,
  farAway: -130,
  behind: 8,
  rockCount: 36,
  crystalCount: 14,
  shipRadius: 0.55,
} as const;

export interface Swarm {
  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly z: Float32Array;
  readonly size: Float32Array;
}

export interface SkyGame {
  readonly rocks: Swarm;
  readonly crystals: Swarm;
  shipX: number;
  shipY: number;
  goalX: number;
  goalY: number;
  distance: number;
  collected: number;
  shields: number;
  safeFor: number;
  isOver: boolean;
}

export const skyLimits = { bottom: 0.4, top: 5.4 } as const;

const crystalPoints = 25;

function createSwarm(count: number): Swarm {
  return {
    x: new Float32Array(count),
    y: new Float32Array(count),
    z: new Float32Array(count),
    size: new Float32Array(count),
  };
}

function placeItem(swarm: Swarm, index: number, z: number, size: number, random: Random): void {
  swarm.x[index] = (random() * 2 - 1) * flight.halfWidth;
  swarm.y[index] = skyLimits.bottom + random() * (skyLimits.top - skyLimits.bottom);
  swarm.z[index] = z;
  swarm.size[index] = size;
}

function rockSize(random: Random): number {
  return 0.55 + random() * 0.85;
}

function spreadSwarm(swarm: Swarm, random: Random, pickSize: (random: Random) => number): void {
  const count = swarm.z.length;
  for (let index = 0; index < count; index += 1) {
    const z = -30 + (flight.farAway + 30) * (index / count);
    placeItem(swarm, index, z, pickSize(random), random);
  }
}

const crystalSize = (): number => 0.5;

export function startFlight(random: Random): SkyGame {
  const rocks = createSwarm(flight.rockCount);
  const crystals = createSwarm(flight.crystalCount);
  spreadSwarm(rocks, random, rockSize);
  spreadSwarm(crystals, random, crystalSize);
  return {
    rocks,
    crystals,
    shipX: 0,
    shipY: 2,
    goalX: 0,
    goalY: 2,
    distance: 0,
    collected: 0,
    shields: 3,
    safeFor: 0,
    isOver: false,
  };
}

export function steerShip(game: SkyGame, x: number, y: number): void {
  game.goalX = Math.min(flight.halfWidth, Math.max(-flight.halfWidth, x));
  game.goalY = Math.min(skyLimits.top, Math.max(skyLimits.bottom, y));
}

export function flightSpeed({ distance }: SkyGame): number {
  return Math.min(62, 24 + distance * 0.018);
}

export function scoreFlight({ distance, collected }: SkyGame): number {
  return Math.floor(distance / 10) + collected * crystalPoints;
}

function advance(
  swarm: Swarm,
  game: SkyGame,
  travelled: number,
  random: Random,
  onTouch: () => void,
  pickSize: (random: Random) => number,
): void {
  const { x, y, z, size } = swarm;
  const span = flight.behind - flight.farAway;
  for (let index = 0; index < z.length; index += 1) {
    const before = z[index] ?? 0;
    const after = before + travelled;
    z[index] = after;
    const reach = (size[index] ?? 0) + flight.shipRadius;
    if (after >= -reach && before <= reach) {
      const awayX = (x[index] ?? 0) - game.shipX;
      const awayY = (y[index] ?? 0) - game.shipY;
      if (awayX * awayX + awayY * awayY < reach * reach) {
        placeItem(swarm, index, after - span, pickSize(random), random);
        onTouch();
        continue;
      }
    }
    if (after > flight.behind) placeItem(swarm, index, after - span, pickSize(random), random);
  }
}

export function stepFlight(game: SkyGame, seconds: number, random: Random): void {
  if (game.isOver) return;
  const travelled = flightSpeed(game) * seconds;
  const follow = 1 - Math.exp(-9 * seconds);
  game.shipX += (game.goalX - game.shipX) * follow;
  game.shipY += (game.goalY - game.shipY) * follow;
  game.distance += travelled;
  game.safeFor = Math.max(0, game.safeFor - seconds);

  const collect = (): void => {
    game.collected += 1;
  };
  const crash = (): void => {
    if (game.safeFor > 0) return;
    game.shields -= 1;
    game.safeFor = 1.5;
    game.isOver = game.shields === 0;
  };
  advance(game.crystals, game, travelled, random, collect, crystalSize);
  advance(game.rocks, game, travelled, random, crash, rockSize);
}
