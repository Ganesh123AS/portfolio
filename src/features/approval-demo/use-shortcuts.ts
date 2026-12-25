import { useEffect, useEffectEvent } from "react";

import type { SessionAction } from "./approval-session";
import { findShortcut } from "./shortcuts";

function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    target.closest("input, textarea, select, [contenteditable]") !== null
  );
}

export function useShortcuts(isOn: boolean, onAction: (action: SessionAction) => void): void {
  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    if (isTyping(event.target)) return;
    const shortcut = findShortcut(event.key);
    if (shortcut === undefined) return;
    event.preventDefault();
    onAction(shortcut.action);
  });

  useEffect(() => {
    if (!isOn) return;
    const listener = (event: KeyboardEvent): void => {
      handleKey(event);
    };
    window.addEventListener("keydown", listener);
    return () => {
      window.removeEventListener("keydown", listener);
    };
  }, [isOn]);
}
