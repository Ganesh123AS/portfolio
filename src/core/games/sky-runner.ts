import type { Random } from "./games";

export const flight = {
  halfWidth: 7,
  farAway: -130,
  behind: 3,
  rockCount: 26,
  dropCount: 11,
  bulletCount: 48,
  sparkCount: 48,
  shipRadius: 0.55,
  maxPower: 10,
} as const;

export const skyLimits = { bottom: 0.4, top: 5.4 } as const;

export interface Swarm {
  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly z: Float32Array;
  readonly size: Float32Array;
}

export interface SkyGame {
  readonly rocks: Swarm;
  readonly rockHealth: Float32Array;
  readonly drops: Swarm;
  readonly bullets: Swarm;
  readonly sparks: Swarm;
  readonly sparkSpeedX: Float32Array;
  readonly sparkSpeedY: Float32Array;
  nextBullet: number;
  nextSpark: number;
  reloadFor: number;
  shipX: number;
  shipY: number;
  goalX: number;
  goalY: number;
  distance: number;
  power: number;
  upgradeFor: number;
  bonus: number;
  life: number;
  hits: number;
  lastDamage: number;
  crashFor: number;
  safeFor: number;
  isOver: boolean;
}

export interface Gun {
  readonly barrels: number;
  readonly shotsPerSecond: number;
  readonly damage: number;
  readonly bulletSize: number;
}

export const fullLife = 100;
const lowLife = 60;
const criticalLife = 30;
const damagePerSize = 14;
const crashTime = 1.5;
const dropPoints = 25;
const rockPoints = 10;
const dropSize = 0.62;
const dropPull = 0.5;
const bulletSpeed = 110;
const bulletRange = -80;
const bulletRadius = 0.3;
export const barrelGap = 0.42;
const upgradeTime = 0.6;
const giantShare = 0.22;
const sparksPerRock = 8;
const span = flight.behind - flight.farAway;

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

function placeRock(game: SkyGame, index: number, z: number, random: Random): void {
  const size = random() < giantShare ? 1.5 + random() * 0.5 : 0.55 + random() * 0.75;
  placeItem(game.rocks, index, z, size, random);
  game.rockHealth[index] = Math.ceil(size * 3);
}

export function readGun(power: number): Gun {
  return {
    barrels: Math.ceil(power / 2),
    shotsPerSecond: 3.5 + power * 0.55,
    damage: 1 + Math.floor(power / 4),
    bulletSize: 0.85 + power * 0.15,
  };
}

export function startFlight(random: Random): SkyGame {
  const game: SkyGame = {
    rocks: createSwarm(flight.rockCount),
    rockHealth: new Float32Array(flight.rockCount),
    drops: createSwarm(flight.dropCount),
    bullets: createSwarm(flight.bulletCount),
    sparks: createSwarm(flight.sparkCount),
    sparkSpeedX: new Float32Array(flight.sparkCount),
    sparkSpeedY: new Float32Array(flight.sparkCount),
    nextBullet: 0,
    nextSpark: 0,
    reloadFor: 0,
    shipX: 0,
    shipY: 2,
    goalX: 0,
    goalY: 2,
    distance: 0,
    power: 0,
    upgradeFor: 0,
    bonus: 0,
    life: fullLife,
    hits: 0,
    lastDamage: 0,
    crashFor: 0,
    safeFor: 0,
    isOver: false,
  };
  const first = -55;
  for (let index = 0; index < flight.rockCount; index += 1) {
    placeRock(game, index, first + (flight.farAway - first) * (index / flight.rockCount), random);
  }
  for (let index = 0; index < flight.dropCount; index += 1) {
    const z = first + (flight.farAway - first) * (index / flight.dropCount);
    placeItem(game.drops, index, z, dropSize, random);
  }
  return game;
}

export type LifeState = "good" | "low" | "critical";

export function readLifeState(life: number): LifeState {
  if (life < criticalLife) return "critical";
  return life <= lowLife ? "low" : "good";
}

export function steerShip(game: SkyGame, x: number, y: number): void {
  game.goalX = Math.min(flight.halfWidth, Math.max(-flight.halfWidth, x));
  game.goalY = Math.min(skyLimits.top, Math.max(skyLimits.bottom, y));
}

export function flightSpeed({ distance }: SkyGame): number {
  return Math.min(62, 24 + distance * 0.018);
}

export function scoreFlight({ distance, bonus }: SkyGame): number {
  return Math.floor(distance / 10) + bonus;
}

function fireGun(game: SkyGame, seconds: number): void {
  if (game.power === 0) return;
  game.reloadFor -= seconds;
  if (game.reloadFor > 0) return;
  const { barrels, shotsPerSecond, bulletSize } = readGun(game.power);
  game.reloadFor = 1 / shotsPerSecond;
  const { x, y, z, size } = game.bullets;
  for (let barrel = 0; barrel < barrels; barrel += 1) {
    const index = game.nextBullet;
    x[index] = game.shipX + (barrel - (barrels - 1) / 2) * barrelGap;
    y[index] = game.shipY;
    z[index] = -1;
    size[index] = bulletSize;
    game.nextBullet = (index + 1) % flight.bulletCount;
  }
}

function throwSparks(
  game: SkyGame,
  x: number,
  y: number,
  z: number,
  size: number,
  random: Random,
): void {
  const { sparks } = game;
  for (let piece = 0; piece < sparksPerRock; piece += 1) {
    const index = game.nextSpark;
    sparks.x[index] = x;
    sparks.y[index] = y;
    sparks.z[index] = z;
    sparks.size[index] = size;
    game.sparkSpeedX[index] = (random() * 2 - 1) * 9;
    game.sparkSpeedY[index] = (random() * 2 - 1) * 9;
    game.nextSpark = (index + 1) % flight.sparkCount;
  }
}

function breakRock(game: SkyGame, rock: number, random: Random): void {
  const { x, y, z, size } = game.rocks;
  const pieceSize = (size[rock] ?? 0) * 0.4;
  throwSparks(game, x[rock] ?? 0, y[rock] ?? 0, z[rock] ?? 0, pieceSize, random);
  game.bonus += rockPoints;
  placeRock(game, rock, flight.farAway, random);
}

function findHitRock(
  { rocks }: SkyGame,
  bulletX: number,
  bulletY: number,
  before: number,
  after: number,
): number {
  let nearest = -1;
  let nearestZ = -Infinity;
  for (let rock = 0; rock < flight.rockCount; rock += 1) {
    const z = rocks.z[rock] ?? 0;
    const reach = (rocks.size[rock] ?? 0) + bulletRadius;
    if (z <= nearestZ || z - reach > before || z + reach < after) continue;
    const awayX = (rocks.x[rock] ?? 0) - bulletX;
    const awayY = (rocks.y[rock] ?? 0) - bulletY;
    if (awayX * awayX + awayY * awayY >= reach * reach) continue;
    nearest = rock;
    nearestZ = z;
  }
  return nearest;
}

function moveBullets(game: SkyGame, seconds: number, random: Random): void {
  const { x, y, z, size } = game.bullets;
  const { damage } = readGun(game.power);
  for (let index = 0; index < flight.bulletCount; index += 1) {
    if (size[index] === 0) continue;
    const before = z[index] ?? 0;
    const after = before - bulletSpeed * seconds;
    z[index] = after;
    const rock = findHitRock(game, x[index] ?? 0, y[index] ?? 0, before, after);
    if (rock >= 0) {
      const health = (game.rockHealth[rock] ?? 0) - damage;
      game.rockHealth[rock] = health;
      if (health <= 0) breakRock(game, rock, random);
    }
    if (rock >= 0 || after < bulletRange) size[index] = 0;
  }
}

function moveSparks(game: SkyGame, seconds: number, travelled: number): void {
  const { x, y, z, size } = game.sparks;
  for (let index = 0; index < flight.sparkCount; index += 1) {
    const left = size[index] ?? 0;
    if (left === 0) continue;
    x[index] = (x[index] ?? 0) + (game.sparkSpeedX[index] ?? 0) * seconds;
    y[index] = (y[index] ?? 0) + (game.sparkSpeedY[index] ?? 0) * seconds;
    z[index] = (z[index] ?? 0) + travelled;
    size[index] = Math.max(0, left - seconds * 0.9);
  }
}

function isTouching(
  game: SkyGame,
  swarm: Swarm,
  index: number,
  before: number,
  extra: number,
): boolean {
  const reach = (swarm.size[index] ?? 0) + flight.shipRadius + extra;
  if ((swarm.z[index] ?? 0) < -reach || before > reach) return false;
  const awayX = (swarm.x[index] ?? 0) - game.shipX;
  const awayY = (swarm.y[index] ?? 0) - game.shipY;
  return awayX * awayX + awayY * awayY < reach * reach;
}

function moveDrops(game: SkyGame, travelled: number, random: Random): void {
  const { z } = game.drops;
  for (let index = 0; index < flight.dropCount; index += 1) {
    const before = z[index] ?? 0;
    const after = before + travelled;
    z[index] = after;
    const isCaught = game.life > 0 && isTouching(game, game.drops, index, before, dropPull);
    if (isCaught) {
      game.power = Math.min(flight.maxPower, game.power + 1);
      game.bonus += dropPoints;
      game.upgradeFor = upgradeTime;
    }
    if (isCaught || after > flight.behind) {
      placeItem(game.drops, index, after - span, dropSize, random);
    }
  }
}

function hurtShip(game: SkyGame, rockSize: number, random: Random): void {
  if (game.life === 0) return;
  const damage = Math.min(game.life, Math.round(rockSize * damagePerSize));
  game.life -= damage;
  game.lastDamage = damage;
  game.hits += 1;
  game.safeFor = 1;
  if (game.life === 0) game.crashFor = crashTime;
  throwSparks(game, game.shipX, game.shipY, 0, 0.25, random);
}

function crashShip(game: SkyGame, seconds: number, random: Random): void {
  const before = Math.ceil(game.crashFor * 6);
  game.crashFor -= seconds;
  game.shipY -= (crashTime - game.crashFor) * 3.2 * seconds;
  if (Math.ceil(game.crashFor * 6) < before) {
    throwSparks(game, game.shipX, game.shipY, 0, 0.3, random);
  }
  if (game.crashFor <= 0) game.isOver = true;
}

function moveRocks(game: SkyGame, travelled: number, random: Random): void {
  const { z } = game.rocks;
  for (let index = 0; index < flight.rockCount; index += 1) {
    const before = z[index] ?? 0;
    const after = before + travelled;
    z[index] = after;
    const isHit = isTouching(game, game.rocks, index, before, 0);
    if (isHit && game.safeFor === 0) hurtShip(game, game.rocks.size[index] ?? 0, random);
    if (isHit || after > flight.behind) placeRock(game, index, after - span, random);
  }
}

export function stepFlight(game: SkyGame, seconds: number, random: Random): void {
  if (game.isOver) return;
  const travelled = flightSpeed(game) * seconds;
  const follow = 1 - Math.exp(-(8 + game.power * 0.6) * seconds);
  game.distance += travelled;
  game.safeFor = Math.max(0, game.safeFor - seconds);
  game.upgradeFor = Math.max(0, game.upgradeFor - seconds);

  if (game.life === 0) {
    crashShip(game, seconds, random);
  } else {
    game.shipX += (game.goalX - game.shipX) * follow;
    game.shipY += (game.goalY - game.shipY) * follow;
    fireGun(game, seconds);
  }
  moveBullets(game, seconds, random);
  moveSparks(game, seconds, travelled);
  moveDrops(game, travelled, random);
  moveRocks(game, travelled, random);
}
