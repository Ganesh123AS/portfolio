import { fullLife } from "./life";

export const gunNames = ["m416", "awm", "groza", "s12k"] as const;
export type GunName = (typeof gunNames)[number];

export interface GunRules {
  readonly magazine: number;
  readonly shotEvery: number;
  readonly reload: number;
  readonly body: number;
  readonly head: number;
  readonly pellets: number;
  readonly range: number;
  readonly spread: number;
  readonly aimSpread: number;
  readonly kick: number;
  readonly scopes: readonly number[];
}

function countDamage(bullets: number, savedByHead: number): Pick<GunRules, "body" | "head"> {
  const body = Math.ceil((fullLife / bullets) * 100) / 100;
  return { body, head: body * (1 + savedByHead) };
}

export const gunRules = {
  m416: {
    magazine: 30,
    shotEvery: 0.11,
    reload: 1.5,
    ...countDamage(20, 4),
    pellets: 1,
    range: 130,
    spread: 0.011,
    aimSpread: 0.003,
    kick: 0.004,
    scopes: [1.6, 3, 6],
  },
  awm: {
    magazine: 5,
    shotEvery: 1.4,
    reload: 2.6,
    ...countDamage(2, 1),
    pellets: 1,
    range: 220,
    spread: 0.04,
    aimSpread: 0.0004,
    kick: 0.03,
    scopes: [4, 8],
  },
  groza: {
    magazine: 30,
    shotEvery: 0.08,
    reload: 1.9,
    ...countDamage(15, 4),
    pellets: 1,
    range: 110,
    spread: 0.015,
    aimSpread: 0.005,
    kick: 0.006,
    scopes: [1.6, 3],
  },
  s12k: {
    magazine: 5,
    shotEvery: 0.3,
    reload: 1.8,
    body: 16,
    head: 24,
    pellets: 8,
    range: 38,
    spread: 0.045,
    aimSpread: 0.03,
    kick: 0.014,
    scopes: [1.4],
  },
} as const satisfies Readonly<Record<GunName, GunRules>>;

export interface CarriedGun {
  readonly name: GunName;
  ammo: number;
  spare: number;
}

export function loadGun(name: GunName, magazines: number): CarriedGun {
  const { magazine } = gunRules[name];
  return { name, ammo: magazine, spare: magazine * magazines };
}

export const scopedFrom = 3;
