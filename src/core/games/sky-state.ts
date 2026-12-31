import { type Difficulty, type Random } from "./games";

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
  readonly difficulty: Difficulty;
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

export function createSwarm(count: number): Swarm {
  return {
    x: new Float32Array(count),
    y: new Float32Array(count),
    z: new Float32Array(count),
    size: new Float32Array(count),
  };
}

export const between = (low: number, high: number, random: Random): number =>
  low + random() * (high - low);

export function setItem(
  swarm: Swarm,
  index: number,
  x: number,
  y: number,
  z: number,
  size: number,
): void {
  swarm.x[index] = x;
  swarm.y[index] = y;
  swarm.z[index] = z;
  swarm.size[index] = size;
}
