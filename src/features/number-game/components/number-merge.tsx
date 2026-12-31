import { cn } from "cn";
import { Combine } from "lucide-react";
import { type CSSProperties, type ReactElement, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  aimAt,
  columnCount,
  canDrop,
  dropNumber,
  findHighest,
  findJoin,
  hasReachedGoal,
  heightOf,
  type Join,
  landNumber,
  type MergeGame,
  rowCount,
  secondsToFall,
  settleStep,
  spendBonus,
  startMerge,
} from "@/core/games/number-merge";
import { GameStage, useDirections, useGameSession } from "@/shared/game";
import { Button } from "@/shared/ui/button";

import { FallingNumber } from "./falling-number";
import { JoiningNumbers } from "./joining-numbers";
import { colorNumber, NumberFace } from "./number-face";
import { NumberLadder } from "./number-ladder";
import { NumberTile, placeAt } from "./number-tile";

const columns = Array.from({ length: columnCount }, (_, column) => column);
const joinTime = 460;

interface Motion {
  readonly time: number;
  readonly drop?: CSSProperties;
  readonly join?: Join | undefined;
}

const planDrop = (across: number, down: number): Motion => {
  const time = Math.round(280 + Math.abs(across) * 35 + Math.max(0, down) * 45);
  const drop = {
    ["--from-x" as string]: `${across * 100}%`,
    ["--from-y" as string]: `${-down * 100}%`,
    ["--time" as string]: `${time}ms`,
  };
  return { time, drop };
};

const standStill: Motion = { time: 0 };
const inOrder = (): number => 0;

export const NumberMerge = (): ReactElement => {
  const { t } = useTranslation("games");
  const [game, setGame] = useState<MergeGame>(() => startMerge(inOrder));
  const [isChoosing, setIsChoosing] = useState<boolean>(false);
  const [chosen, setChosen] = useState<number>();
  const [motion, setMotion] = useState<Motion>(standStill);
  const [pointed, setPointed] = useState<number>();
  const falling = useRef<HTMLSpanElement>(null);
  const session = useGameSession("number-merge", (difficulty) => {
    setGame(startMerge(Math.random, difficulty));
    setIsChoosing(false);
    setChosen(undefined);
    setMotion(standStill);
  });
  const { finish, setScore } = session;
  const isPlaying = session.phase === "playing";
  const isFalling = isPlaying && !game.isSettling && !isChoosing;

  useEffect(() => {
    if (!isPlaying || !game.isSettling) return;
    const timer = setTimeout(() => {
      const next = settleStep(game);
      setGame(next);
      setMotion((shown) => ({
        ...shown,
        time: joinTime,
        join: findJoin(game, next) ?? shown.join,
      }));
      if (next.isOver) finish(next.score);
      else setScore(next.score);
    }, motion.time);
    return () => {
      clearTimeout(timer);
    };
  }, [game, motion, isPlaying, finish, setScore]);

  const show = (next: MergeGame): void => {
    const dropped = next.tiles.at(-1);
    if (next === game || dropped === undefined) return;
    const board = falling.current?.parentElement?.getBoundingClientRect();
    const fallen = falling.current?.getBoundingClientRect();
    const cell = (board?.height ?? 0) / (rowCount + 1);
    const top = cell > 0 ? ((fallen?.top ?? 0) - (board?.top ?? 0)) / cell : 0;
    setMotion(planDrop(game.column - dropped.column, rowCount - dropped.row - top));
    setGame(next);
  };

  const drop = (column: number): void => {
    if (isFalling) show(dropNumber(game, column, Math.random));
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
    const next = spendBonus(game, chosen, id);
    setGame(next);
    setMotion({ time: joinTime, join: findJoin(game, next) });
    setChosen(undefined);
    setIsChoosing(false);
  };

  const aimed = pointed ?? game.column;
  const landingRow = heightOf(game, aimed);

  return (
    <GameStage
      session={session}
      className="max-w-sm"
      gauge={
        <div className="mb-3 flex items-center gap-4">
          <NumberLadder highest={findHighest(game)} />
          <p className="flex items-center gap-2">
            <span className="text-ink-soft">{t("merge.next")}</span>
            <span key={game.fallingId} className="tile-arrive block size-9">
              <NumberFace value={game.next} className="rounded-lg text-lg sm:text-lg" />
            </span>
          </p>
        </div>
      }
      message={hasReachedGoal(game) ? t("merge.goal") : undefined}
    >
      <div
        className="number-board relative m-1.5 overflow-hidden select-none"
        style={colorNumber(game.falling)}
        onPointerLeave={() => {
          setPointed(undefined);
        }}
      >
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
              className={cn("number-rail touch-manipulation p-1 focus-visible:-outline-offset-2")}
              data-aimed={isFalling && aimed === column}
              onPointerMove={({ pointerType }) => {
                if (pointerType === "mouse") setPointed(column);
              }}
              onClick={() => {
                drop(column);
              }}
            >
              <span className="number-slots block size-full rounded-lg" />
            </button>
          ))}
        </div>
        {isFalling && canDrop(game, aimed) && landingRow < rowCount && (
          <span
            className="number-place number-glide pointer-events-none absolute top-0 left-0 p-1"
            style={{ transform: placeAt(aimed, landingRow) }}
          >
            <span className="landing-place block size-full rounded-xl" />
          </span>
        )}
        {game.tiles.map((tile) => (
          <NumberTile
            key={tile.id}
            value={tile.value}
            column={tile.column}
            row={tile.row}
            drop={tile.id === game.fallingId - 1 ? motion.drop : undefined}
            isJoined={tile.id === motion.join?.target.id}
            isChosen={tile.id === chosen}
          />
        ))}
        {motion.join && <JoiningNumbers key={game.score} join={motion.join} />}
        {!game.isSettling && !game.isOver && (
          <FallingNumber
            key={game.fallingId}
            ref={falling}
            value={game.falling}
            column={game.column}
            height={heightOf(game, game.column)}
            seconds={secondsToFall(game)}
            isMoving={isFalling}
            onLand={() => {
              show(landNumber(game, Math.random));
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
              style={{ transform: placeAt(column, row) }}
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
