import { type RefObject, useEffect, useState } from "react";

export interface SceneActivity {
  readonly isWanted: boolean;
  readonly isActive: boolean;
}

const firstActions = ["pointermove", "pointerdown", "touchstart", "wheel", "keydown"] as const;

function prefersStillImage(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useSceneActivity(frame: RefObject<HTMLElement | null>): SceneActivity {
  const [hasActed, setHasActed] = useState<boolean>(false);
  const [isInView, setIsInView] = useState<boolean>(false);
  const [wasWanted, setWasWanted] = useState<boolean>(false);

  useEffect(() => {
    if (prefersStillImage()) return;
    const controller = new AbortController();
    const onAction = (): void => {
      setHasActed(true);
      controller.abort();
    };
    for (const action of firstActions) {
      window.addEventListener(action, onAction, { passive: true, signal: controller.signal });
    }
    return () => {
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const element = frame.current;
    if (element === null) return;
    const observer = new IntersectionObserver(([entry]) => {
      setIsInView(entry?.isIntersecting ?? false);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [frame]);

  const isActive = hasActed && isInView;
  if (isActive && !wasWanted) setWasWanted(true);
  return { isWanted: wasWanted, isActive };
}
