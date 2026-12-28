import { cn } from "cn";
import { Circle, X } from "lucide-react";
import { type ReactElement, useEffect, useEffectEvent, useId, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  type Board,
  chooseCell,
  emptyBoard,
  findWin,
  listFreeCells,
  type Mark,
  placeMark,
} from "@/core/games/tic-tac-toe";
import { GameStage, useGameSession } from "@/shared/game";
import { Label } from "@/shared/ui/label";
import { Switch } from "@/shared/ui/switch";

const player: Mark = "x";
const computer: Mark = "o";
const thinkingTime = 350;
const easyMistakes = 0.45;

type Outcome = "won" | "lost" | "draw";

const readOutcome = (board: Board): Outcome | undefined => {
  const win = findWin(board);
  if (win !== undefined) return win.mark === player ? "won" : "lost";
  return listFreeCells(board).length === 0 ? "draw" : undefined;
};

export const TicTacToe = (): ReactElement => {
  const { t } = useTranslation("games");
  const switchId = useId();
  const [board, setBoard] = useState<Board>(emptyBoard);
  const [isComputerTurn, setIsComputerTurn] = useState<boolean>(false);
  const [isHard, setIsHard] = useState<boolean>(false);
  const [streak, setStreak] = useState<number>(0);
  const session = useGameSession("tic-tac-toe", () => {
    setBoard(emptyBoard);
    setIsComputerTurn(false);
  });
  const outcome = readOutcome(board);
  const winningLine = findWin(board)?.line;

  const place = (cell: number, mark: Mark): void => {
    const next = placeMark(board, cell, mark);
    const result = readOutcome(next);
    setBoard(next);
    setIsComputerTurn(mark === player);
    if (result === undefined) return;
    const wins = result === "won" ? streak + 1 : result === "lost" ? 0 : streak;
    setStreak(wins);
    session.finish(wins);
  };

  const answer = useEffectEvent(() => {
    const cell = chooseCell(board, computer, isHard ? 0 : easyMistakes, Math.random);
    if (cell !== undefined) place(cell, computer);
  });

  const isThinking = isComputerTurn && session.phase === "playing";
  useEffect(() => {
    if (!isThinking) return;
    const timer = setTimeout(answer, thinkingTime);
    return () => {
      clearTimeout(timer);
    };
  }, [isThinking]);

  return (
    <>
      <GameStage
        session={{ ...session, score: streak }}
        className="max-w-md"
        message={outcome && t(`ticTacToe.${outcome}`)}
      >
        <div className="grid aspect-square grid-cols-3 grid-rows-3 gap-px bg-line">
          {board.map((mark, cell) => (
            <button
              key={cell}
              type="button"
              aria-label={t("ticTacToe.cell", {
                row: Math.floor(cell / 3) + 1,
                column: (cell % 3) + 1,
                mark: t(`ticTacToe.marks.${mark ?? "empty"}`),
              })}
              aria-disabled={mark !== null || isComputerTurn}
              className={cn(
                "grid place-items-center bg-surface",
                mark === null && "hover:bg-line/50",
                winningLine?.includes(cell) && "bg-panel text-on-panel",
              )}
              onClick={() => {
                if (mark === null && !isComputerTurn) place(cell, player);
              }}
            >
              {mark === "x" && (
                <X className="size-3/5 motion-safe:animate-in motion-safe:zoom-in" />
              )}
              {mark === "o" && (
                <Circle className="size-1/2 text-engrave motion-safe:animate-in motion-safe:zoom-in" />
              )}
            </button>
          ))}
        </div>
      </GameStage>
      <div className="mx-auto mt-4 flex max-w-md items-center gap-3">
        <Switch
          id={switchId}
          checked={isHard}
          disabled={session.phase === "playing"}
          onCheckedChange={setIsHard}
        />
        <Label htmlFor={switchId}>{t("ticTacToe.hard")}</Label>
      </div>
    </>
  );
};
