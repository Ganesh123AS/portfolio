import type { ReactElement } from "react";

import { Canvas } from "./canvas";

export function RemitDrawing(): ReactElement {
  return (
    <Canvas>
      <path
        d="M70 158C120 20 280 20 330 158"
        strokeWidth={3}
        strokeDasharray="3 9"
        strokeLinecap="round"
        className="stroke-note-ink"
      />
      <path
        d="M70 158C120 20 280 20 330 158"
        pathLength={1}
        strokeWidth={6}
        strokeDasharray={1}
        className="stroke-note-ink [stroke-dashoffset:0.45] group-hover:[stroke-dashoffset:0]"
      />
      <circle cx={70} cy={158} r={36} className="fill-note-ink" />
      <circle cx={330} cy={158} r={36} className="fill-note-ink" />
      <text x={70} y={171} textAnchor="middle" fontSize={36} className="fill-note-paper">
        ¥
      </text>
      <text x={330} y={170} textAnchor="middle" fontSize={30} className="fill-note-paper">
        रु
      </text>
      <rect x={116} y={96} width={168} height={92} rx={10} className="fill-note-paper" />
      <text x={134} y={126} fontSize={17} className="fill-note-ink">
        JPY 50,000
      </text>
      <path d="M134 141h132" strokeWidth={2} strokeDasharray="4 4" className="stroke-note-ink" />
      <text x={134} y={170} fontSize={17} fontWeight={700} className="fill-note-ink">
        NPR 44,500
      </text>
    </Canvas>
  );
}
