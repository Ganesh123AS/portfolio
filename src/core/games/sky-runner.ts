import { type Difficulty, type Random } from "./games";
import { fullLife } from "./life";
import { readLevel } from "./sky-levels";
import { placeRock, moveRocks, moveBlackRocks } from "./sky-rocks";
import { crashShip, moveSparks, moveDrops } from "./sky-ship";
import { fireGun, moveBullets } from "./sky-shooting";
import { type SkyGame, createSwarm, flight } from "./sky-state";

export { steerShip } from "./sky-ship";
export { type Gun, barrelGap, readGun } from "./sky-shooting";
export { flight, skyLimits, type Swarm, type SkyGame } from "./sky-state";

const firstBlackRockAt = 180;

export function startFlight(random: Random, difficulty: Difficulty = "medium"): SkyGame {
  const level = readLevel(0, difficulty);
  const game: SkyGame = {
    difficulty,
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

export function flightSpeed({ distance }: SkyGame): number {
  return Math.min(62, 24 + distance * 0.018);
}

export function scoreFlight({ distance, bonus }: SkyGame): number {
  return Math.floor(distance / 10) + bonus;
}

export function stepFlight(game: SkyGame, seconds: number, random: Random): void {
  if (game.isOver) return;
  const level = readLevel(scoreFlight(game), game.difficulty);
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
