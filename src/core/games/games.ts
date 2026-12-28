export const gameIds = [
  "tic-tac-toe",
  "memory-match",
  "number-merge",
  "snake",
  "brick-breaker",
  "sky-runner",
] as const;
export type GameId = (typeof gameIds)[number];

export const gameLevels = ["easy", "medium", "advanced"] as const;
export type GameLevel = (typeof gameLevels)[number];

export type Random = () => number;

export type Direction = "up" | "down" | "left" | "right";
