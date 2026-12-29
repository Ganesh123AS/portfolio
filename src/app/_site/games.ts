import type { GameId } from "@/core/games/games";
import { createLazyFactory } from "@/factories/lazy-factory";

export const createGame = createLazyFactory<GameId>({
  "tic-tac-toe": async () => (await import("@/features/tic-tac-toe-game")).TicTacToe,
  "memory-match": async () => (await import("@/features/memory-game")).MemoryMatch,
  "number-merge": async () => (await import("@/features/number-game")).NumberMerge,
  snake: async () => (await import("@/features/snake-game")).Snake,
  "brick-breaker": async () => (await import("@/features/brick-game")).BrickBreaker,
  "last-standing": async () => (await import("@/features/battle-game")).Battle,
  "sky-runner": async () => (await import("@/features/sky-game")).SkyRunner,
});
