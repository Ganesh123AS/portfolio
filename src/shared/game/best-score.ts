import { useCallback, useSyncExternalStore } from "react";

import type { GameId } from "@/core/games/games";

const listeners = new Set<() => void>();
const scoresOfThisVisit = new Map<GameId, number>();

const toKey = (id: GameId): string => `best-score:${id}`;

export function readBestScore(id: GameId): number {
  const visit = scoresOfThisVisit.get(id) ?? 0;
  try {
    const saved = Number(localStorage.getItem(toKey(id)));
    return Number.isFinite(saved) ? Math.max(saved, visit) : visit;
  } catch {
    return visit;
  }
}

export function saveBestScore(id: GameId, score: number): void {
  if (score <= readBestScore(id)) return;
  scoresOfThisVisit.set(id, score);
  try {
    localStorage.setItem(toKey(id), String(score));
  } catch {
    scoresOfThisVisit.set(id, score);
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

export function useBestScore(id: GameId): number {
  const read = useCallback(() => readBestScore(id), [id]);
  return useSyncExternalStore(subscribe, read, readAtBuild);
}
