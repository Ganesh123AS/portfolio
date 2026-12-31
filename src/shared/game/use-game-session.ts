import { useCallback, useEffect, useState } from "react";

import type { Difficulty, GameId } from "@/core/games/games";

import { saveBestScore, useBestScore } from "./best-score";

export type GamePhase = "ready" | "playing" | "paused" | "over";

export interface GameSession {
  readonly phase: GamePhase;
  readonly score: number;
  readonly best: number;
  readonly difficulty: Difficulty | undefined;
  readonly choose: (difficulty: Difficulty) => void;
  readonly play: () => void;
  readonly pause: () => void;
  readonly setScore: (score: number) => void;
  readonly finish: (score: number) => void;
}

export function useGameSession(id: GameId, onStart: (difficulty: Difficulty) => void): GameSession {
  const [difficulty, setDifficulty] = useState<Difficulty>();
  const best = useBestScore(id, difficulty ?? "medium");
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
      if (difficulty !== undefined) saveBestScore(id, difficulty, finalScore);
      setPhase("over");
    },
    [id, difficulty],
  );

  return {
    phase,
    score,
    best: phase === "over" ? best : Math.max(best, score),
    difficulty,
    choose: setDifficulty,
    play: () => {
      if (difficulty === undefined) return;
      if (phase !== "paused") {
        setScore(0);
        onStart(difficulty);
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
