import type { ReactElement } from "react";

import { Canvas } from "./canvas";

interface Order {
  readonly price: string;
  readonly buy: number;
  readonly sell: number;
}

const orders: readonly Order[] = [
  { price: "512.4", buy: 118, sell: 34 },
  { price: "511.9", buy: 92, sell: 62 },
  { price: "511.2", buy: 74, sell: 78 },
  { price: "510.8", buy: 46, sell: 104 },
  { price: "510.1", buy: 28, sell: 112 },
];

export const BrokerDrawing = (): ReactElement => {
  return (
    <Canvas>
      <rect x={24} y={18} width={352} height={204} rx={10} className="fill-plate-ink" />
      {orders.map(({ price, buy, sell }, index) => {
        const y = 38 + index * 35;
        return (
          <g key={price}>
            <rect
              x={164 - buy}
              y={y}
              width={buy}
              height={24}
              rx={3}
              className="origin-[164px_0] fill-plate-soft group-hover:scale-x-[0.8]"
            />
            <rect
              x={236}
              y={y}
              width={sell}
              height={24}
              rx={3}
              className="origin-[236px_0] fill-plate-soft group-hover:scale-x-[1.12]"
            />
            <text x={200} y={y + 17} textAnchor="middle" fontSize={15} className="fill-plate-paper">
              {price}
            </text>
          </g>
        );
      })}
    </Canvas>
  );
};
