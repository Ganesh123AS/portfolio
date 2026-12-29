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

export const botCount = 20;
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

export function countBattleLevel(left: number): number {
  return left <= sharperFrom ? 2 : 1;
}

export function readBattleLevel(left: number): BattleLevel {
  return battleLevels[countBattleLevel(left) - 1] ?? battleLevels[0];
}
