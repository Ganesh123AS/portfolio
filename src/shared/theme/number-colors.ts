import { type NumberColor, numberColors } from "./colors";

export function readNumberColor(value: number): NumberColor {
  const step = Math.max(0, Math.round(Math.log2(value)) - 1);
  return numberColors[step % numberColors.length] ?? numberColors[0];
}
