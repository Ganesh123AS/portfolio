import { cn } from "cn";
import type { CSSProperties, ReactElement } from "react";

import { readNumberColor } from "@/shared/theme";

export interface NumberFaceProps {
  readonly value: number;
  readonly className?: string | undefined;
}

export const colorNumber = (value: number): CSSProperties => {
  const { fill, text } = readNumberColor(value);
  return { ["--tile" as string]: fill, ["--tile-text" as string]: text };
};

export const NumberFace = ({ value, className }: NumberFaceProps): ReactElement => (
  <span
    className={cn(
      "merge-tile grid size-full place-items-center rounded-xl font-display text-2xl font-bold tabular-nums sm:text-3xl",
      value >= 1000 && "text-lg sm:text-xl",
      className,
    )}
    style={colorNumber(value)}
  >
    {value}
  </span>
);
