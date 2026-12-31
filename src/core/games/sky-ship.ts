import { type Random } from "./games";
import { skyRules } from "./sky-levels";
import { type SkyGame, flight, skyLimits, type Swarm } from "./sky-state";

const damagePerSize = 14;

const crashTime = 1.5;

const dropPoints = 25;

const dropPull = 0.5;

const upgradeTime = 0.6;

const sparksPerRock = 8;

export function steerShip(game: SkyGame, x: number, y: number): void {
  game.goalX = Math.min(flight.halfWidth, Math.max(-flight.halfWidth, x));
  game.goalY = Math.min(skyLimits.top, Math.max(skyLimits.bottom, y));
}

export function throwSparks(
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

export function moveSparks(game: SkyGame, seconds: number, travelled: number): void {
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

export function isTouching(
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

export function moveDrops(game: SkyGame, travelled: number): void {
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

export function hurtShip(game: SkyGame, rockSize: number, random: Random): void {
  if (game.life === 0 || game.safeFor > 0) return;
  const damage = Math.min(
    game.life,
    Math.round(rockSize * damagePerSize * skyRules[game.difficulty].damage),
  );
  game.life -= damage;
  game.lastDamage = damage;
  game.hits += 1;
  game.power = Math.max(flight.minPower, game.power - 1);
  game.safeFor = 1;
  if (game.life === 0) game.crashFor = crashTime;
  throwSparks(game, game.shipX, game.shipY, 0, 0.25, random);
}

export function crashShip(game: SkyGame, seconds: number, random: Random): void {
  const before = Math.ceil(game.crashFor * 6);
  game.crashFor -= seconds;
  game.shipY -= (crashTime - game.crashFor) * 3.2 * seconds;
  if (Math.ceil(game.crashFor * 6) < before) {
    throwSparks(game, game.shipX, game.shipY, 0, 0.3, random);
  }
  if (game.crashFor <= 0) game.isOver = true;
}
