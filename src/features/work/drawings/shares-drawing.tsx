import type { ReactElement } from "react";

import { Canvas } from "./canvas";

const candles: readonly (readonly [x: number, top: number, height: number])[] = [
  [68, 158, 34],
  [112, 162, 26],
  [156, 126, 44],
  [200, 132, 30],
  [244, 98, 52],
  [288, 104, 34],
  [332, 66, 50],
];

export const SharesDrawing = (): ReactElement => {
  return (
    <Canvas>
      <path
        d="M24 60h352M24 110h352M24 160h352M24 210h352"
        strokeWidth={1.5}
        opacity={0.35}
        className="stroke-plate-ink"
      />
      <path
        d="M24 176 68 150l44 18 44-52 44 22 44-46 44 16 44-44 44-14v160H24z"
        className="origin-bottom fill-plate-ink group-hover:scale-y-[1.08] [transform-box:fill-box]"
      />
      {candles.map(([x, top, height], index) => (
        <g
          key={x}
          className={index % 2 === 0 ? "group-hover:-translate-y-2" : "group-hover:translate-y-2"}
        >
          <path
            d={`M${x} ${top - 12}v${height + 24}`}
            strokeWidth={3}
            className="stroke-plate-paper"
          />
          <rect
            x={x - 8}
            y={top}
            width={16}
            height={height}
            rx={2}
            className={index % 2 === 0 ? "fill-plate-soft" : "fill-plate-mid"}
          />
        </g>
      ))}
    </Canvas>
  );
};
