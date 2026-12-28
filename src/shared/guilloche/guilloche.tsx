import { cn } from "cn";
import { type ReactElement, useId, useMemo } from "react";

import { createGuilloche, guillocheSize } from "./geometry";

export interface GuillocheProps {
  readonly seed: string;
  readonly className?: string;
  readonly detail?: "mark" | "large";
  readonly isDrawn?: boolean;
}

const copiesFor = { mark: 9, large: 16 } as const;
const centre = guillocheSize / 2;

export const Guilloche = ({
  seed,
  className,
  detail = "mark",
  isDrawn = false,
}: GuillocheProps): ReactElement => {
  const id = useId();
  const rings = useMemo(() => createGuilloche(seed, copiesFor[detail]), [seed, detail]);

  return (
    <svg
      key={seed}
      viewBox={`0 0 ${guillocheSize} ${guillocheSize}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={detail === "mark" ? 4.5 : 1.4}
      aria-hidden="true"
      focusable="false"
      className={cn("text-engrave", className)}
    >
      {rings.map((ring, index) => (
        <g key={index}>
          <defs>
            <path
              id={`${id}-${index}`}
              d={ring.path}
              pathLength={1}
              className={isDrawn ? "guilloche-line" : undefined}
            />
          </defs>
          {ring.rotations.map((rotation) => (
            <use
              key={rotation}
              href={`#${id}-${index}`}
              transform={`rotate(${rotation} ${centre} ${centre})`}
            />
          ))}
        </g>
      ))}
    </svg>
  );
};
