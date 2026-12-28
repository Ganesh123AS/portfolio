import { useEffect, useEffectEvent } from "react";

const longestFrame = 0.05;

export function useGameLoop(isRunning: boolean, onFrame: (seconds: number) => void): void {
  const runFrame = useEffectEvent(onFrame);

  useEffect(() => {
    if (!isRunning) return;
    let last: number | undefined;
    let request = requestAnimationFrame(function tick(now) {
      request = requestAnimationFrame(tick);
      runFrame(Math.min(longestFrame, (now - (last ?? now)) / 1000));
      last = now;
    });
    return () => {
      cancelAnimationFrame(request);
    };
  }, [isRunning]);
}
