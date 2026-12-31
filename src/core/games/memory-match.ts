import type { Difficulty, Random } from "./games";
import { shuffle } from "./shuffle";

export const pairCount = 8;

export interface MemoryRules {
  readonly lookingTime: number;
  readonly turnCost: number;
}

export const memoryRules: Readonly<Record<Difficulty, MemoryRules>> = {
  easy: { lookingTime: 1300, turnCost: 3 },
  medium: { lookingTime: 850, turnCost: 5 },
  hard: { lookingTime: 450, turnCost: 8 },
};

export interface MemoryGame {
  readonly difficulty: Difficulty;
  readonly cards: readonly number[];
  readonly open: readonly number[];
  readonly found: ReadonlySet<number>;
  readonly turns: number;
}

export function dealCards(random: Random, difficulty: Difficulty = "medium"): MemoryGame {
  const pictures = Array.from({ length: pairCount * 2 }, (_, index) => index % pairCount);
  return { difficulty, cards: shuffle(pictures, random), open: [], found: new Set(), turns: 0 };
}

export function isPairOpen({ cards, open: [first, second] }: MemoryGame): boolean {
  return first !== undefined && second !== undefined && cards[first] === cards[second];
}

export function openCard(game: MemoryGame, card: number): MemoryGame {
  const picture = game.cards[card];
  const isShown = game.open.includes(card) || (picture !== undefined && game.found.has(picture));
  if (picture === undefined || isShown || game.open.length === 2) return game;
  const open = [...game.open, card];
  if (open.length < 2) return { ...game, open };
  const next = { ...game, open, turns: game.turns + 1 };
  return isPairOpen(next) ? { ...next, open: [], found: new Set([...game.found, picture]) } : next;
}

export function hideCards(game: MemoryGame): MemoryGame {
  return game.open.length < 2 ? game : { ...game, open: [] };
}

export function isComplete({ found }: MemoryGame): boolean {
  return found.size === pairCount;
}

export function scoreTurns(turns: number, difficulty: Difficulty = "medium"): number {
  return Math.max(10, 100 - Math.max(0, turns - pairCount) * memoryRules[difficulty].turnCost);
}
