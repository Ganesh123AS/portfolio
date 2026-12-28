import type { Random } from "./games";
import { readLevel, type SkyLevel } from "./sky-levels";

export const flight = {
  halfWidth: 7,
  farAway: -130,
  behind: 3,
  rockReach: 10.5,
  rockCount: 60,
  blackRockCount: 24,
  dropCount: 11,
  bulletCount: 48,
  sparkCount: 48,
  shipRadius: 0.55,
  minPower: 1,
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
  readonly rockDrift: Float32Array;
  rocksInUse: number;
  readonly blackRocks: Swarm;
  readonly blackHealth: Float32Array;
  readonly blackDriftX: Float32Array;
  readonly blackDriftY: Float32Array;
  readonly breaksLeft: Uint8Array;
  nextBlackRockAt: number;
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
const rockBottom = -0.3;
const rockTop = 6.1;
const driftSpeed = 3;
const firstBlackRockAt = 180;
const blackRockStrength = 2;
const blackRockBreaks = 2;
const piecesPerBreak = [0, 2, 3] as const;
const pieceShare = 0.6;
const pieceSpeed = 3.4;
const arrivalDepth = 30;
const dropSize = 0.62;
const dropPull = 0.5;
const bulletSpeed = 110;
const bulletRange = -80;
const bulletRadius = 0.3;
export const barrelGap = 0.42;
const upgradeTime = 0.6;
const giantShare = 0.22;
const bigRock = 1.5;
const bigRockExtra = 1.25;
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

const between = (low: number, high: number, random: Random): number =>
  low + random() * (high - low);

function setItem(swarm: Swarm, index: number, x: number, y: number, z: number, size: number): void {
  swarm.x[index] = x;
  swarm.y[index] = y;
  swarm.z[index] = z;
  swarm.size[index] = size;
}

function releaseDrop(
  game: SkyGame,
  { x, y, z, size }: Swarm,
  rock: number,
  { dropShare }: SkyLevel,
  random: Random,
): void {
  const isBig = (size[rock] ?? 0) >= bigRock;
  if (!isBig && random() >= dropShare) return;
  const index = game.drops.size.indexOf(0);
  if (index < 0) return;
  const atX = Math.min(flight.halfWidth, Math.max(-flight.halfWidth, x[rock] ?? 0));
  const atY = Math.min(skyLimits.top, Math.max(skyLimits.bottom, y[rock] ?? 0));
  setItem(game.drops, index, atX, atY, z[rock] ?? 0, dropSize);
}

function throwRock(
  game: SkyGame,
  swarm: Swarm,
  index: number,
  z: number,
  size: number,
  aimed: number,
  random: Random,
): void {
  const isAimed = random() < aimed;
  const x = isAimed
    ? game.shipX + between(-1.4, 1.4, random)
    : between(-flight.rockReach, flight.rockReach, random);
  const y = isAimed ? game.shipY + between(-1, 1, random) : between(rockBottom, rockTop, random);
  setItem(swarm, index, x, y, z, size);
}

const weighRock = (size: number): number => (size >= bigRock ? bigRockExtra : 1);

function placeRock(
  game: SkyGame,
  index: number,
  z: number,
  { aimed, toughness, drifting }: SkyLevel,
  random: Random,
): void {
  const size = random() < giantShare ? between(bigRock, 2, random) : between(0.55, 1.3, random);
  throwRock(game, game.rocks, index, z, size, aimed, random);
  game.rockHealth[index] = Math.ceil(size * 3 * toughness * weighRock(size));
  game.rockDrift[index] = random() < drifting ? between(-driftSpeed, driftSpeed, random) : 0;
}

function countBlackHealth(size: number, { toughness }: SkyLevel): number {
  return Math.ceil(size * 3 * toughness) * blackRockStrength;
}

function sendBlackRock(game: SkyGame, level: SkyLevel, random: Random): void {
  if (game.distance < game.nextBlackRockAt) return;
  game.nextBlackRockAt = game.distance + level.blackRockEvery * between(0.7, 1.3, random);
  const index = game.blackRocks.size.indexOf(0);
  if (index < 0) return;
  const size = between(1.4, 1.8, random);
  throwRock(game, game.blackRocks, index, flight.farAway, size, 0.5, random);
  game.blackHealth[index] = countBlackHealth(size, level);
  game.blackDriftX[index] = 0;
  game.blackDriftY[index] = 0;
  game.breaksLeft[index] = blackRockBreaks;
}

export function readGun(power: number): Gun {
  return {
    barrels: Math.ceil(power / 2),
    shotsPerSecond: 6 + power * 0.3,
    damage: 1 + Math.floor(power / 4),
    bulletSize: 0.85 + power * 0.15,
  };
}

export function startFlight(random: Random): SkyGame {
  const level = readLevel(0);
  const game: SkyGame = {
    rocks: createSwarm(flight.rockCount),
    rockHealth: new Float32Array(flight.rockCount),
    rockDrift: new Float32Array(flight.rockCount),
    rocksInUse: level.rocks,
    blackRocks: createSwarm(flight.blackRockCount),
    blackHealth: new Float32Array(flight.blackRockCount),
    blackDriftX: new Float32Array(flight.blackRockCount),
    blackDriftY: new Float32Array(flight.blackRockCount),
    breaksLeft: new Uint8Array(flight.blackRockCount),
    nextBlackRockAt: firstBlackRockAt,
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
    power: flight.minPower,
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
  for (let index = 0; index < level.rocks; index += 1) {
    const z = first + (flight.farAway - first) * (index / level.rocks);
    placeRock(game, index, z, level, random);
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

function burstRock({ x, y, z, size }: Swarm, rock: number, game: SkyGame, random: Random): void {
  const sparkSize = (size[rock] ?? 0) * 0.4;
  throwSparks(game, x[rock] ?? 0, y[rock] ?? 0, z[rock] ?? 0, sparkSize, random);
}

function hitRock(
  game: SkyGame,
  rock: number,
  damage: number,
  level: SkyLevel,
  random: Random,
): void {
  const health = (game.rockHealth[rock] ?? 0) - damage;
  game.rockHealth[rock] = health;
  if (health > 0) return;
  burstRock(game.rocks, rock, game, random);
  releaseDrop(game, game.rocks, rock, level, random);
  game.bonus += rockPoints;
  placeRock(game, rock, flight.farAway, level, random);
}

function splitBlackRock(game: SkyGame, rock: number, level: SkyLevel, random: Random): void {
  const { blackRocks, blackHealth, blackDriftX, blackDriftY, breaksLeft } = game;
  const breaks = breaksLeft[rock] ?? 0;
  if (breaks === 0) releaseDrop(game, blackRocks, rock, level, random);
  const pieces = piecesPerBreak[breaks] ?? 0;
  const pieceSize = (blackRocks.size[rock] ?? 0) * pieceShare;
  const x = blackRocks.x[rock] ?? 0;
  const y = blackRocks.y[rock] ?? 0;
  const z = blackRocks.z[rock] ?? 0;
  const turn = random() * Math.PI;
  blackRocks.size[rock] = 0;
  for (let piece = 0; piece < pieces; piece += 1) {
    const index = blackRocks.size.indexOf(0);
    if (index < 0) return;
    const angle = turn + (piece / pieces) * Math.PI * 2;
    const [sideways, upwards] = [Math.cos(angle), Math.sin(angle)];
    const away = pieceSize * 0.9;
    const pieceZ = z - between(1, 4, random);
    setItem(blackRocks, index, x + sideways * away, y + upwards * away, pieceZ, pieceSize);
    blackHealth[index] = countBlackHealth(pieceSize, level);
    blackDriftX[index] = sideways * pieceSpeed;
    blackDriftY[index] = upwards * pieceSpeed * 0.5;
    breaksLeft[index] = breaks - 1;
  }
}

function hitBlackRock(
  game: SkyGame,
  rock: number,
  damage: number,
  level: SkyLevel,
  random: Random,
): void {
  const health = (game.blackHealth[rock] ?? 0) - damage;
  game.blackHealth[rock] = health;
  if (health > 0) return;
  burstRock(game.blackRocks, rock, game, random);
  game.bonus += rockPoints * blackRockStrength;
  splitBlackRock(game, rock, level, random);
}

function findHitRock(
  rocks: Swarm,
  bulletX: number,
  bulletY: number,
  before: number,
  after: number,
): number {
  let nearest = -1;
  let nearestZ = -Infinity;
  for (let rock = 0; rock < rocks.size.length; rock += 1) {
    const size = rocks.size[rock] ?? 0;
    if (size === 0) continue;
    const z = rocks.z[rock] ?? 0;
    const reach = size + bulletRadius;
    if (z <= nearestZ || z - reach > before || z + reach < after) continue;
    const awayX = (rocks.x[rock] ?? 0) - bulletX;
    const awayY = (rocks.y[rock] ?? 0) - bulletY;
    if (awayX * awayX + awayY * awayY >= reach * reach) continue;
    nearest = rock;
    nearestZ = z;
  }
  return nearest;
}

function moveBullets(game: SkyGame, seconds: number, level: SkyLevel, random: Random): void {
  const { rocks, blackRocks } = game;
  const { x, y, z, size } = game.bullets;
  const { damage } = readGun(game.power);
  for (let index = 0; index < flight.bulletCount; index += 1) {
    if (size[index] === 0) continue;
    const before = z[index] ?? 0;
    const after = before - bulletSpeed * seconds;
    z[index] = after;
    const atX = x[index] ?? 0;
    const atY = y[index] ?? 0;
    const rock = findHitRock(rocks, atX, atY, before, after);
    const blackRock = findHitRock(blackRocks, atX, atY, before, after);
    const isBlackFirst =
      blackRock >= 0 && (rock < 0 || (blackRocks.z[blackRock] ?? 0) > (rocks.z[rock] ?? 0));
    if (isBlackFirst) hitBlackRock(game, blackRock, damage, level, random);
    else if (rock >= 0) hitRock(game, rock, damage, level, random);
    if (isBlackFirst || rock >= 0 || after < bulletRange) size[index] = 0;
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

function moveDrops(game: SkyGame, travelled: number): void {
  const { z, size } = game.drops;
  for (let index = 0; index < flight.dropCount; index += 1) {
    if (size[index] === 0) continue;
    const before = z[index] ?? 0;
    const after = before + travelled;
    z[index] = after;
    const isCaught = game.life > 0 && isTouching(game, game.drops, index, before, dropPull);
    if (isCaught) {
      game.power = Math.min(flight.maxPower, game.power + 1);
      game.bonus += dropPoints;
      game.upgradeFor = upgradeTime;
    }
    if (isCaught || after > flight.behind) size[index] = 0;
  }
}

function hurtShip(game: SkyGame, rockSize: number, random: Random): void {
  if (game.life === 0 || game.safeFor > 0) return;
  const damage = Math.min(game.life, Math.round(rockSize * damagePerSize));
  game.life -= damage;
  game.lastDamage = damage;
  game.hits += 1;
  game.power = Math.max(flight.minPower, game.power - 1);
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

function drift(
  places: Float32Array,
  speeds: Float32Array,
  index: number,
  seconds: number,
  low: number,
  high: number,
): void {
  const speed = speeds[index] ?? 0;
  if (speed === 0) return;
  const next = (places[index] ?? 0) + speed * seconds;
  if ((next < low && speed < 0) || (next > high && speed > 0)) speeds[index] = -speed;
  else places[index] = next;
}

function moveRocks(
  game: SkyGame,
  seconds: number,
  travelled: number,
  level: SkyLevel,
  random: Random,
): void {
  const { x, z, size } = game.rocks;
  if (game.rocksInUse < level.rocks) {
    const start = flight.farAway - random() * arrivalDepth;
    placeRock(game, game.rocksInUse, start, level, random);
    game.rocksInUse += 1;
  }
  for (let index = 0; index < game.rocksInUse; index += 1) {
    const before = z[index] ?? 0;
    const after = before + travelled;
    z[index] = after;
    drift(x, game.rockDrift, index, seconds, -flight.rockReach, flight.rockReach);
    const isHit = isTouching(game, game.rocks, index, before, 0);
    if (isHit) hurtShip(game, (size[index] ?? 0) * weighRock(size[index] ?? 0), random);
    if (isHit || after > flight.behind) placeRock(game, index, after - span, level, random);
  }
}

function moveBlackRocks(
  game: SkyGame,
  seconds: number,
  travelled: number,
  level: SkyLevel,
  random: Random,
): void {
  sendBlackRock(game, level, random);
  const { x, y, z, size } = game.blackRocks;
  for (let index = 0; index < flight.blackRockCount; index += 1) {
    if (size[index] === 0) continue;
    const before = z[index] ?? 0;
    const after = before + travelled;
    z[index] = after;
    drift(x, game.blackDriftX, index, seconds, -flight.rockReach, flight.rockReach);
    drift(y, game.blackDriftY, index, seconds, rockBottom, rockTop);
    const isHit = isTouching(game, game.blackRocks, index, before, 0);
    if (isHit) hurtShip(game, (size[index] ?? 0) * blackRockStrength, random);
    if (isHit || after > flight.behind) size[index] = 0;
  }
}

export function stepFlight(game: SkyGame, seconds: number, random: Random): void {
  if (game.isOver) return;
  const level = readLevel(scoreFlight(game));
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
  moveBullets(game, seconds, level, random);
  moveSparks(game, seconds, travelled);
  moveDrops(game, travelled);
  moveRocks(game, seconds, travelled, level, random);
  moveBlackRocks(game, seconds, travelled, level, random);
}
