import { cn } from "cn";
import {
  Cloud,
  Code,
  Cpu,
  Database,
  GitBranch,
  Globe,
  Lock,
  type LucideIcon,
  Terminal,
} from "lucide-react";
import { type ReactElement, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  dealCards,
  hideCards,
  isComplete,
  memoryRules,
  type MemoryGame,
  openCard,
  scoreTurns,
} from "@/core/games/memory-match";
import { GameCounter, GameStage, useGameSession } from "@/shared/game";

interface Picture {
  readonly name: "code" | "database" | "cloud" | "cpu" | "globe" | "lock" | "branch" | "terminal";
  readonly Icon: LucideIcon;
}

const pictures: readonly Picture[] = [
  { name: "code", Icon: Code },
  { name: "database", Icon: Database },
  { name: "cloud", Icon: Cloud },
  { name: "cpu", Icon: Cpu },
  { name: "globe", Icon: Globe },
  { name: "lock", Icon: Lock },
  { name: "branch", Icon: GitBranch },
  { name: "terminal", Icon: Terminal },
];

const inOrder = (): number => 0;

export const MemoryMatch = (): ReactElement => {
  const { t } = useTranslation("games");
  const [game, setGame] = useState<MemoryGame>(() => dealCards(inOrder));
  const session = useGameSession("memory-match", (difficulty) => {
    setGame(dealCards(Math.random, difficulty));
  });
  const { lookingTime } = memoryRules[game.difficulty];
  const isLooking = game.open.length === 2;

  useEffect(() => {
    if (!isLooking) return;
    const timer = setTimeout(() => {
      setGame(hideCards);
    }, lookingTime);
    return () => {
      clearTimeout(timer);
    };
  }, [isLooking, lookingTime]);

  const turnCard = (card: number): void => {
    const next = openCard(game, card);
    setGame(next);
    if (isComplete(next)) session.finish(scoreTurns(next.turns, next.difficulty));
  };

  return (
    <GameStage
      session={session}
      status={<GameCounter label={t("memory.turns")} value={game.turns} />}
      message={t("memory.done")}
    >
      <div className="grid aspect-square grid-cols-4 grid-rows-4 gap-2 p-2 sm:gap-3 sm:p-3">
        {game.cards.map((value, card) => {
          const picture = pictures[value];
          const isFound = game.found.has(value);
          const isShown = isFound || game.open.includes(card);
          return (
            <button
              key={card}
              type="button"
              aria-label={t("memory.card", {
                number: card + 1,
                picture: t(`memory.pictures.${(isShown && picture?.name) || "closed"}`),
              })}
              className="perspective-midrange"
              onClick={() => {
                turnCard(card);
              }}
            >
              <span
                className={cn(
                  "grid size-full place-items-center rounded-lg border transform-3d motion-safe:transition-transform motion-safe:duration-300",
                  isShown ? "rotate-y-180 bg-panel text-on-panel" : "blueprint bg-paper",
                  isFound && "border-engrave bg-surface text-engrave",
                )}
              >
                {isShown && picture !== undefined && (
                  <picture.Icon aria-hidden="true" className="size-1/2 rotate-y-180" />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </GameStage>
  );
};
