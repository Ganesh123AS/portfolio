import { useSyncExternalStore } from "react";

const subscribe = (): (() => void) => () => undefined;

export function useIsReady(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
