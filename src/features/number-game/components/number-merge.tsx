import { cn } from "cn";
import { Combine } from "lucide-react";
import { type ReactElement, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  aimAt,
  columnCount,
  dropNumber,
  hasReachedGoal,
  heightOf,
  landNumber,
  type MergeGame,
  rowCount,
  secondsToFall,
  settleStep,
  spendBonus,
  startMerge,
} from "@/core/games/number-merge";
import { GameCounter, GameStage, useDirections, useGameSession } from "@/shared/game";
import { Button } from "@/shared/ui/button";

import { FallingNumber } from "./falling-number";
import { NumberTile } from "./number-tile";

const columns = Array.from({ length: columnCount }, (_, column) => column);
const settleTime = 170;
const inOrder = (): number => 0;

export const NumberMerge = (): ReactElement => {
  const { t } = useTranslation("games");
  const [game, setGame] = useState<MergeGame>(() => startMerge(inOrder));
  const [isChoosing, setIsChoosing] = useState<boolean>(false);
  const [chosen, setChosen] = useState<number>();
  const session = useGameSession("number-merge", () => {
    setGame(startMerge(Math.random));
    setIsChoosing(false);
    setChosen(undefined);
  });
  const { finish, setScore } = session;
  const isPlaying = session.phase === "playing";
  const isFalling = isPlaying && !game.isSettling && !isChoosing;

  useEffect(() => {
    if (!isPlaying || !game.isSettling) return;
    const timer = setTimeout(() => {
      const next = settleStep(game);
      setGame(next);
      if (next.isOver) finish(next.score);
      else setScore(next.score);
    }, settleTime);
    return () => {
      clearTimeout(timer);
    };
  }, [game, isPlaying, finish, setScore]);

  const drop = (column: number): void => {
    if (isFalling) setGame(dropNumber(game, column, Math.random));
  };

  useDirections({
    isActive: isFalling,
    isRepeatable: true,
    onDirection: (direction) => {
      if (direction === "left") setGame(aimAt(game, game.column - 1));
      if (direction === "right") setGame(aimAt(game, game.column + 1));
      if (direction === "down") drop(game.column);
    },
  });

  const choose = (id: number): void => {
    if (chosen === undefined || chosen === id) {
      setChosen(chosen === id ? undefined : id);
      return;
    }
    setGame(spendBonus(game, chosen, id));
    setChosen(undefined);
    setIsChoosing(false);
  };

  return (
    <GameStage
      session={session}
      className="max-w-sm"
      status={<GameCounter label={t("merge.next")} value={game.next} />}
      message={hasReachedGoal(game) ? t("merge.goal") : undefined}
    >
      <div className="number-board relative m-1.5 overflow-hidden select-none">
        <div className="grid size-full grid-cols-5">
          {columns.map((column) => (
            <button
              key={column}
              type="button"
              disabled={isChoosing}
              aria-label={t("merge.column", {
                column: column + 1,
                falling: game.falling,
                height: heightOf(game, column),
              })}
              className={cn(
                "touch-manipulation p-1 focus-visible:-outline-offset-2",
                isFalling && "hover:bg-line/40",
                isFalling && game.column === column && "bg-line/40",
              )}
              onClick={() => {
                drop(column);
              }}
            >
              <span className="number-slots block size-full rounded-lg" />
            </button>
          ))}
        </div>
        {game.tiles.map((tile) => (
          <NumberTile
            key={tile.id}
            value={tile.value}
            column={tile.column}
            row={tile.row}
            isDropped={tile.id === game.fallingId - 1}
            isChosen={tile.id === chosen}
          />
        ))}
        {!game.isSettling && !game.isOver && (
          <FallingNumber
            key={game.fallingId}
            value={game.falling}
            column={game.column}
            height={heightOf(game, game.column)}
            seconds={secondsToFall(game)}
            isMoving={isFalling}
            onLand={() => {
              setGame(landNumber(game, Math.random));
            }}
          />
        )}
        {isChoosing &&
          game.tiles.map(({ id, value, column, row }) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === chosen}
              aria-label={t("merge.pick", { value, column: column + 1, row: row + 1 })}
              className="number-place absolute top-0 left-0 z-10 rounded-xl hover:bg-ink/10"
              style={{ transform: `translate(${column * 100}%, ${(rowCount - row) * 100}%)` }}
              onClick={() => {
                choose(id);
              }}
            />
          ))}
      </div>
      <div className="flex items-center gap-3 border-t p-3">
        <Button
          variant={isChoosing ? "default" : "outline"}
          aria-pressed={isChoosing}
          disabled={game.bonuses === 0 || game.tiles.length < 2 || game.isSettling}
          onClick={() => {
            setIsChoosing(!isChoosing);
            setChosen(undefined);
          }}
        >
          <Combine aria-hidden="true" />
          {t("merge.bonus", { bonuses: game.bonuses })}
        </Button>
        <p role="status" className="text-sm leading-snug text-ink-soft">
          {isChoosing ? t(chosen === undefined ? "merge.first" : "merge.second") : ""}
        </p>
      </div>
    </GameStage>
  );
};
