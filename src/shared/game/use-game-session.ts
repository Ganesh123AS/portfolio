import { useCallback, useEffect, useState } from "react";

import type { GameId } from "@/core/games/games";

import { saveBestScore, useBestScore } from "./best-score";

export type GamePhase = "ready" | "playing" | "paused" | "over";

export interface GameSession {
  readonly phase: GamePhase;
  readonly score: number;
  readonly best: number;
  readonly play: () => void;
  readonly pause: () => void;
  readonly setScore: (score: number) => void;
  readonly finish: (score: number) => void;
}

export function useGameSession(id: GameId, onStart: () => void): GameSession {
  const best = useBestScore(id);
  const [phase, setPhase] = useState<GamePhase>("ready");
  const [score, setScore] = useState<number>(0);

  useEffect(() => {
    if (phase !== "playing") return;
    const pauseWhenHidden = (): void => {
      if (document.hidden) setPhase("paused");
    };
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => {
      document.removeEventListener("visibilitychange", pauseWhenHidden);
    };
  }, [phase]);

  const finish = useCallback(
    (finalScore: number) => {
      setScore(finalScore);
      saveBestScore(id, finalScore);
      setPhase("over");
    },
    [id],
  );

  return {
    phase,
    score,
    best: Math.max(best, score),
    play: () => {
      if (phase !== "paused") {
        setScore(0);
        onStart();
      }
      setPhase("playing");
    },
    pause: () => {
      setPhase("paused");
    },
    setScore,
    finish,
  };
}
