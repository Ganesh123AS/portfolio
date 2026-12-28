import { flight } from "@/core/games/sky-runner";
import type { ThemeColors } from "@/shared/theme";

const steps = [
  { from: flight.maxPower, color: "stamp" },
  { from: 7, color: "panel" },
  { from: 4, color: "plateMid" },
] as const;

export function readBulletColor(power: number): keyof ThemeColors {
  return steps.find(({ from }) => power >= from)?.color ?? "ink";
}
