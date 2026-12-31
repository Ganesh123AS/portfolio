export const gameIds = [
  "sky-runner",
  "tic-tac-toe",
  "memory-match",
  "number-merge",
  "snake",
  "brick-breaker",
  "last-standing",
] as const;
export type GameId = (typeof gameIds)[number];

export const gameLevels = ["easy", "medium", "advanced"] as const;
export type GameLevel = (typeof gameLevels)[number];

export const difficulties = ["easy", "medium", "hard"] as const;
export type Difficulty = (typeof difficulties)[number];

export type Random = () => number;

export type Direction = "up" | "down" | "left" | "right";
