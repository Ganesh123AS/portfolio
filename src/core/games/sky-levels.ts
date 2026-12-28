export interface SkyLevel {
  readonly rocks: number;
  readonly toughness: number;
  readonly aimed: number;
  readonly drifting: number;
  readonly blackRockEvery: number;
}

export const pointsPerLevel = 2000;

export const skyLevels = [
  { rocks: 40, toughness: 1, aimed: 0.15, drifting: 0, blackRockEvery: 150 },
  { rocks: 44, toughness: 1.3, aimed: 0.2, drifting: 0.1, blackRockEvery: 120 },
  { rocks: 48, toughness: 1.6, aimed: 0.24, drifting: 0.2, blackRockEvery: 100 },
  { rocks: 52, toughness: 2, aimed: 0.28, drifting: 0.3, blackRockEvery: 80 },
  { rocks: 56, toughness: 2.5, aimed: 0.32, drifting: 0.4, blackRockEvery: 65 },
  { rocks: 60, toughness: 3, aimed: 0.36, drifting: 0.5, blackRockEvery: 50 },
] as const satisfies readonly SkyLevel[];

export function countLevel(score: number): number {
  return Math.min(skyLevels.length, 1 + Math.floor(score / pointsPerLevel));
}

export function readLevel(score: number): SkyLevel {
  return skyLevels[countLevel(score) - 1] ?? skyLevels[0];
}
