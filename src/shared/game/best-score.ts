import { useCallback, useSyncExternalStore } from "react";

import type { Difficulty, GameId } from "@/core/games/games";

const listeners = new Set<() => void>();
const scoresOfThisVisit = new Map<string, number>();

const toKey = (id: GameId, difficulty: Difficulty): string =>
  difficulty === "medium" ? `best-score:${id}` : `best-score:${id}:${difficulty}`;

export function readBestScore(id: GameId, difficulty: Difficulty): number {
  const key = toKey(id, difficulty);
  const visit = scoresOfThisVisit.get(key) ?? 0;
  try {
    const saved = Number(localStorage.getItem(key));
    return Number.isFinite(saved) ? Math.max(saved, visit) : visit;
  } catch {
    return visit;
  }
}

export function saveBestScore(id: GameId, difficulty: Difficulty, score: number): void {
  if (score <= readBestScore(id, difficulty)) return;
  const key = toKey(id, difficulty);
  scoresOfThisVisit.set(key, score);
  try {
    localStorage.setItem(key, String(score));
  } catch {
    scoresOfThisVisit.set(key, score);
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const readAtBuild = (): number => 0;

export function useBestScore(id: GameId, difficulty: Difficulty): number {
  const read = useCallback(() => readBestScore(id, difficulty), [id, difficulty]);
  return useSyncExternalStore(subscribe, read, readAtBuild);
}
