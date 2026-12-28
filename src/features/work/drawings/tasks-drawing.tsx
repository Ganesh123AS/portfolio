import type { ReactElement } from "react";

import { Canvas } from "./canvas";

interface Card {
  readonly x: number;
  readonly y: number;
  readonly tone: string;
}

const cards: readonly Card[] = [
  { x: 34, y: 32, tone: "fill-plate-mid" },
  { x: 34, y: 88, tone: "fill-plate-soft" },
  { x: 34, y: 144, tone: "fill-plate-paper" },
  { x: 156, y: 32, tone: "fill-plate-paper" },
  { x: 278, y: 32, tone: "fill-plate-soft" },
  { x: 278, y: 88, tone: "fill-plate-soft" },
];

export const TasksDrawing = (): ReactElement => {
  return (
    <Canvas>
      {[24, 146, 268].map((x) => (
        <rect key={x} x={x} y={18} width={108} height={204} rx={10} className="fill-plate-ink" />
      ))}
      {cards.map(({ x, y, tone }) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width={88} height={48} rx={6} className={tone} />
          <path
            d={`M${x + 12} ${y + 17}h52M${x + 12} ${y + 31}h34`}
            strokeWidth={5}
            className="stroke-plate-ink"
          />
        </g>
      ))}
      <g className="translate-y-[-6px] rotate-[4deg] group-hover:translate-x-[122px] group-hover:translate-y-[56px] group-hover:rotate-0 [transform-box:fill-box] [transform-origin:center]">
        <rect x={156} y={88} width={88} height={48} rx={6} className="fill-plate-soft" />
        <path d="M168 105h52M168 119h34" strokeWidth={5} className="stroke-plate-ink" />
      </g>
    </Canvas>
  );
};
