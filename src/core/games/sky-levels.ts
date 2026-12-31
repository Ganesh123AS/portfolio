import type { Difficulty } from "./games";

export interface SkyLevel {
  readonly rocks: number;
  readonly toughness: number;
  readonly aimed: number;
  readonly drifting: number;
  readonly blackRockEvery: number;
  readonly dropShare: number;
}

export const pointsPerLevel = 2000;

export const skyLevels = [
  { rocks: 40, toughness: 1, aimed: 0.15, drifting: 0, blackRockEvery: 150, dropShare: 0.65 },
  { rocks: 44, toughness: 1.3, aimed: 0.2, drifting: 0.1, blackRockEvery: 120, dropShare: 0.45 },
  { rocks: 48, toughness: 1.8, aimed: 0.24, drifting: 0.2, blackRockEvery: 100, dropShare: 0.35 },
  { rocks: 52, toughness: 2.5, aimed: 0.28, drifting: 0.3, blackRockEvery: 80, dropShare: 0.28 },
  { rocks: 56, toughness: 3.4, aimed: 0.32, drifting: 0.4, blackRockEvery: 65, dropShare: 0.22 },
  { rocks: 60, toughness: 4.5, aimed: 0.36, drifting: 0.5, blackRockEvery: 50, dropShare: 0.16 },
] as const satisfies readonly SkyLevel[];

export interface SkyRules {
  readonly toughness: number;
  readonly aimed: number;
  readonly damage: number;
}

export const skyRules: Readonly<Record<Difficulty, SkyRules>> = {
  easy: { toughness: 0.7, aimed: 0.6, damage: 0.6 },
  medium: { toughness: 1, aimed: 1, damage: 1 },
  hard: { toughness: 1.4, aimed: 1.6, damage: 1.5 },
};

const planLevels = ({ toughness, aimed }: SkyRules): readonly SkyLevel[] =>
  skyLevels.map((level) => ({
    ...level,
    toughness: level.toughness * toughness,
    aimed: level.aimed * aimed,
  }));

const levelsOf: Readonly<Record<Difficulty, readonly SkyLevel[]>> = {
  easy: planLevels(skyRules.easy),
  medium: skyLevels,
  hard: planLevels(skyRules.hard),
};

export function countLevel(score: number): number {
  return Math.min(skyLevels.length, 1 + Math.floor(score / pointsPerLevel));
}

export function readLevel(score: number, difficulty: Difficulty = "medium"): SkyLevel {
  return levelsOf[difficulty][countLevel(score) - 1] ?? skyLevels[0];
}
