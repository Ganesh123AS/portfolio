import { type Random } from "./games";
import { type SkyLevel } from "./sky-levels";
import { throwSparks, isTouching, hurtShip } from "./sky-ship";
import { flight, type SkyGame, type Swarm, skyLimits, setItem, between } from "./sky-state";

const rockPoints = 10;

const rockBottom = -0.3;

const rockTop = 6.1;

const driftSpeed = 3;

const blackRockStrength = 2;

const blackRockBreaks = 2;

const piecesPerBreak = [0, 2, 3] as const;

const pieceShare = 0.6;

const pieceSpeed = 3.4;

const arrivalDepth = 30;

const dropSize = 0.62;

const giantShare = 0.22;

const bigRock = 1.5;

const bigRockExtra = 1.25;

const span = flight.behind - flight.farAway;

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

export function placeRock(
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

function burstRock({ x, y, z, size }: Swarm, rock: number, game: SkyGame, random: Random): void {
  const sparkSize = (size[rock] ?? 0) * 0.4;
  throwSparks(game, x[rock] ?? 0, y[rock] ?? 0, z[rock] ?? 0, sparkSize, random);
}

export function hitRock(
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

export function hitBlackRock(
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

export function moveRocks(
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

export function moveBlackRocks(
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
