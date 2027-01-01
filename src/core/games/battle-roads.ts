export interface Road {
  readonly along: "x" | "z";
  readonly at: number;
}

export const roadHalf = 3.5;
export const pavementHalf = 4.7;

export const roads: readonly Road[] = [
  { along: "z", at: -35 },
  { along: "z", at: -8 },
  { along: "z", at: 33 },
  { along: "x", at: -86 },
  { along: "x", at: -17.5 },
  { along: "x", at: 44 },
  { along: "x", at: 109 },
  { along: "z", at: -140 },
  { along: "z", at: 150 },
  { along: "z", at: -230 },
  { along: "z", at: -302 },
  { along: "z", at: 252 },
  { along: "x", at: -165 },
  { along: "x", at: 172 },
];

export function isOnRoad(x: number, z: number, room = 0): boolean {
  return roads.some(({ along, at }) => Math.abs((along === "x" ? z : x) - at) < roadHalf + room);
}
