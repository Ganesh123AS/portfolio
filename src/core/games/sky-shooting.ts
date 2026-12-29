import { type Random } from "./games";
import { type SkyLevel } from "./sky-levels";
import { hitBlackRock, hitRock } from "./sky-rocks";
import { type SkyGame, flight, type Swarm } from "./sky-state";

export interface Gun {
  readonly barrels: number;
  readonly shotsPerSecond: number;
  readonly damage: number;
  readonly bulletSize: number;
}

const bulletSpeed = 110;

const bulletRange = -80;

const bulletRadius = 0.3;

export const barrelGap = 0.42;

export function readGun(power: number): Gun {
  return {
    barrels: Math.ceil(power / 2),
    shotsPerSecond: 6 + power * 0.3,
    damage: 1 + Math.floor(power / 4),
    bulletSize: 0.85 + power * 0.15,
  };
}

export function fireGun(game: SkyGame, seconds: number): void {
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

export function moveBullets(game: SkyGame, seconds: number, level: SkyLevel, random: Random): void {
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
