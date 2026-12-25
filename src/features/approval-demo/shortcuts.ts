import type { SessionAction } from "./approval-session";

export type ShortcutName = "asha" | "bikash" | "propose" | "approve" | "reject" | "withdraw";

export interface Shortcut {
  readonly key: string;
  readonly name: ShortcutName;
  readonly action: SessionAction;
}

export const shortcuts: readonly Shortcut[] = [
  { key: "1", name: "asha", action: { kind: "switch", person: "asha" } },
  { key: "2", name: "bikash", action: { kind: "switch", person: "bikash" } },
  { key: "s", name: "propose", action: { kind: "propose" } },
  { key: "a", name: "approve", action: { kind: "approve" } },
  { key: "r", name: "reject", action: { kind: "ask-reason" } },
  { key: "w", name: "withdraw", action: { kind: "withdraw" } },
];

export function findShortcut(key: string): Shortcut | undefined {
  return shortcuts.find((shortcut) => shortcut.key === key.toLowerCase());
}
