import { pavementHalf, roads } from "./battle-roads";

export const cityHalf = { x: 72, z: 122 } as const;
export const river = { from: 84, to: 108 } as const;

const deepest = 1;
const bankSlope = 0.5;
const swimFrom = 0.4;
const swimShare = 0.55;

export const bridges: readonly number[] = roads
  .filter(({ along }) => along === "x")
  .map(({ at }) => at)
  .sort((first, second) => first - second);

export const isDesert = (x: number): boolean => x > river.to;

export const isRiver = (x: number, room = 0): boolean =>
  x > river.from - room && x < river.to + room;

export function readDepth(x: number, z: number): number {
  const fromBank = Math.min(x - river.from, river.to - x);
  if (fromBank <= 0) return 0;
  let away = fromBank;
  for (const at of bridges) away = Math.min(away, Math.abs(z - at) - pavementHalf);
  return Math.min(deepest, Math.max(0, away * bankSlope));
}

export const readPace = (x: number, z: number): number =>
  readDepth(x, z) > swimFrom ? swimShare : 1;
