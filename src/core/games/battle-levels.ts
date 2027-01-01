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
  readonly wits: number;
}

export const botCount = 50;

const medium: BattleLevel = {
  sight: 58,
  speed: 4.8,
  reaction: 0.4,
  accuracy: 0.55,
  damage: 12,
  shotEvery: 0.33,
  attackers: 4,
  hunting: 0.6,
  wits: 0.85,
};

type Share = Pick<BattleLevel, "sight" | "reaction" | "accuracy" | "damage">;
type Fixed = Pick<BattleLevel, "wits"> & { readonly moreAttackers: number };

const planLevel = (share: Share, { moreAttackers, ...fixed }: Fixed): BattleLevel => ({
  ...medium,
  ...fixed,
  sight: medium.sight * share.sight,
  reaction: medium.reaction * share.reaction,
  accuracy: medium.accuracy * share.accuracy,
  damage: Math.round(medium.damage * share.damage),
  attackers: medium.attackers + moreAttackers,
});

const levels: Readonly<Record<Difficulty, BattleLevel>> = {
  easy: planLevel(
    { sight: 0.8, reaction: 1.7, accuracy: 0.62, damage: 0.6 },
    { wits: 0.3, moreAttackers: -1 },
  ),
  medium,
  hard: planLevel(
    { sight: 1.25, reaction: 0.5, accuracy: 1.45, damage: 1.5 },
    { wits: 1, moreAttackers: 2 },
  ),
};

export const readBattleLevel = (difficulty: Difficulty = "medium"): BattleLevel =>
  levels[difficulty];
