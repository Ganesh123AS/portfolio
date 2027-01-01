import type { Difficulty } from "./games";

export interface BattleLevel {
  readonly sight: number;
  readonly speed: number;
  readonly reaction: number;
  readonly accuracy: number;
  readonly damage: number;
  readonly shotEvery: number;
  readonly attackers: number;
  readonly hunting: number;
}

export const botCount = 50;
export const sharperFrom = 10;

export const battleLevels = [
  {
    sight: 38,
    speed: 3.4,
    reaction: 0.9,
    accuracy: 0.26,
    damage: 5,
    shotEvery: 0.5,
    attackers: 2,
    hunting: 0.12,
  },
  {
    sight: 48,
    speed: 4.1,
    reaction: 0.65,
    accuracy: 0.34,
    damage: 7,
    shotEvery: 0.42,
    attackers: 3,
    hunting: 0.45,
  },
] as const satisfies readonly BattleLevel[];

type BotSkill = Pick<BattleLevel, "sight" | "reaction" | "accuracy" | "damage">;

const planLevels = (skill: BotSkill): readonly BattleLevel[] =>
  battleLevels.map((level) => ({
    ...level,
    sight: level.sight * skill.sight,
    reaction: level.reaction * skill.reaction,
    accuracy: level.accuracy * skill.accuracy,
    damage: Math.round(level.damage * skill.damage),
  }));

const levelsOf: Readonly<Record<Difficulty, readonly BattleLevel[]>> = {
  easy: planLevels({ sight: 0.8, reaction: 1.5, accuracy: 0.65, damage: 0.6 }),
  medium: battleLevels,
  hard: planLevels({ sight: 1.25, reaction: 0.6, accuracy: 1.5, damage: 1.6 }),
};

export function countBattleLevel(left: number): number {
  return left <= sharperFrom ? 2 : 1;
}

export function readBattleLevel(left: number, difficulty: Difficulty = "medium"): BattleLevel {
  return levelsOf[difficulty][countBattleLevel(left) - 1] ?? battleLevels[0];
}
