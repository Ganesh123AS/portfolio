import { cn } from "cn";
import { type CSSProperties, type ReactElement, useState } from "react";
import { useTranslation } from "react-i18next";

import type { Direction } from "@/core/games/games";
import {
  boardSize,
  canMove,
  hasReachedGoal,
  type MergeGame,
  playMove,
  startMerge,
  type Tile,
} from "@/core/games/number-merge";
import { GameStage, useDirections, useGameSession } from "@/shared/game";

const spots = Array.from({ length: boardSize ** 2 }, (_, index) => index);
const firstRandom = (): number => 0.4;

const styleOf = ({ value, row, column }: Tile): CSSProperties => ({
  transform: `translate(${column * 100}%, ${row * 100}%)`,
  ["--strength" as string]: `${Math.min(100, Math.log2(value) * 11)}%`,
});

export const NumberMerge = (): ReactElement => {
  const { t } = useTranslation("games");
  const [game, setGame] = useState<MergeGame>(() => startMerge(firstRandom));
  const session = useGameSession("number-merge", () => {
    setGame(startMerge(Math.random));
  });

  const move = (direction: Direction): void => {
    const next = playMove(game, direction, Math.random);
    if (next === game) return;
    setGame(next);
    if (canMove(next)) session.setScore(next.score);
    else session.finish(next.score);
  };
  const swipe = useDirections({
    isActive: session.phase === "playing",
    isRepeatable: false,
    onDirection: move,
  });

  return (
    <GameStage session={session} message={hasReachedGoal(game) ? t("merge.goal") : undefined}>
      <div
        role="img"
        aria-label={t("merge.board", {
          tiles: [...game.tiles]
            .sort((first, second) => second.value - first.value)
            .map(({ value }) => value)
            .join(", "),
        })}
        className="aspect-square touch-none p-1.5 select-none sm:p-2"
        {...swipe}
      >
        <div className="relative size-full">
          <div className="grid size-full grid-cols-4">
            {spots.map((spot) => (
              <span key={spot} className="p-1 sm:p-1.5">
                <span className="block size-full rounded-lg bg-line/45" />
              </span>
            ))}
          </div>
          {[...game.tiles]
            .sort((first, second) => first.id - second.id)
            .map((tile) => (
              <span
                key={tile.id}
                className="absolute top-0 left-0 size-1/4 p-1 motion-safe:transition-transform motion-safe:duration-120 sm:p-1.5"
                style={styleOf(tile)}
              >
                <span
                  key={tile.value}
                  className={cn(
                    "merge-tile grid size-full place-items-center rounded-lg font-display text-3xl font-bold tabular-nums motion-safe:animate-in motion-safe:duration-150 motion-safe:zoom-in-75 sm:text-5xl",
                    tile.value >= 1024 && "text-2xl sm:text-4xl",
                    tile.value >= 128 ? "text-on-panel" : "text-ink",
                  )}
                >
                  {tile.value}
                </span>
              </span>
            ))}
        </div>
      </div>
    </GameStage>
  );
};
