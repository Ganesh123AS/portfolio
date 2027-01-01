import { mapSize } from "./battle-map";
import type { Random } from "./games";

export interface Zone {
  x: number;
  z: number;
  radius: number;
  stage: number;
  clock: number;
  fromX: number;
  fromZ: number;
  fromRadius: number;
  toX: number;
  toZ: number;
  toRadius: number;
}

const firstRadius = 410;

export const zoneStages = [
  { wait: 55, shrink: 50, radius: 220 },
  { wait: 40, shrink: 40, radius: 120 },
  { wait: 30, shrink: 30, radius: 60 },
  { wait: 25, shrink: 25, radius: 28 },
] as const;

export function openZone(): Zone {
  return {
    x: 0,
    z: 0,
    radius: firstRadius,
    stage: 0,
    clock: 0,
    fromX: 0,
    fromZ: 0,
    fromRadius: firstRadius,
    toX: 0,
    toZ: 0,
    toRadius: firstRadius,
  };
}

function chooseNext(zone: Zone, radius: number, random: Random): void {
  const angle = random() * Math.PI * 2;
  const away = random() * (zone.radius - radius) * 0.8;
  const limitX = Math.max(0, mapSize.halfX - radius);
  const limitZ = Math.max(0, mapSize.halfZ - radius);
  zone.toRadius = radius;
  zone.fromX = zone.x;
  zone.fromZ = zone.z;
  zone.fromRadius = zone.radius;
  zone.toX = Math.min(limitX, Math.max(-limitX, zone.x + Math.cos(angle) * away));
  zone.toZ = Math.min(limitZ, Math.max(-limitZ, zone.z + Math.sin(angle) * away));
}

export function shrinkZone(zone: Zone, seconds: number, random: Random): void {
  const stage = zoneStages[zone.stage];
  if (stage === undefined) return;
  const before = zone.clock;
  zone.clock += seconds;
  if (before === 0) chooseNext(zone, stage.radius, random);
  if (zone.clock < stage.wait) return;
  const share = Math.min(1, (zone.clock - stage.wait) / stage.shrink);
  zone.x = zone.fromX + (zone.toX - zone.fromX) * share;
  zone.z = zone.fromZ + (zone.toZ - zone.fromZ) * share;
  zone.radius = zone.fromRadius + (stage.radius - zone.fromRadius) * share;
  if (share < 1) return;
  zone.stage += 1;
  zone.clock = 0;
}

export function isInZone(zone: Zone, x: number, z: number, room = 0): boolean {
  return Math.hypot(x - zone.x, z - zone.z) <= zone.radius - room;
}

export function isInNextZone(
  { toX, toZ, toRadius }: Zone,
  x: number,
  z: number,
  room = 0,
): boolean {
  return Math.hypot(x - toX, z - toZ) <= toRadius - room;
}

export function countToShrink({ stage, clock }: Zone): number {
  const next = zoneStages[stage];
  return next === undefined ? 0 : Math.max(0, Math.ceil(next.wait - clock));
}
