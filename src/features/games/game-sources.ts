import type { GameId } from "@/core/games/games";

const folder = "https://github.com/Ganesh123AS/portfolio/tree/main/src/features";

export const gameSources: Readonly<Record<GameId, string>> = {
  "tic-tac-toe": `${folder}/tic-tac-toe-game`,
  "memory-match": `${folder}/memory-game`,
  "number-merge": `${folder}/number-game`,
  snake: `${folder}/snake-game`,
  "brick-breaker": `${folder}/brick-game`,
  "last-standing": `${folder}/battle-game`,
  "sky-runner": `${folder}/sky-game`,
};
