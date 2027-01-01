import { countStoreys, houses, houseSize } from "./battle-map";
import type { BattleGame, Supply, SupplyKind } from "./battle-state";
import { fullLife } from "./life";

export const carryLimit = (level: number): { readonly medkit: number; readonly drink: number } => ({
  medkit: level + 1,
  drink: level * 2 + 1,
});

export const healing = { medkit: 70, drink: 25 } as const;

const takeReach = 1.2;
const sameFloor = 1;
const bagEvery = 4;
const tallest = 4;

const lay = (kind: SupplyKind, x: number, y: number, z: number, level = 0): Supply => ({
  kind,
  level,
  x,
  y,
  z,
  isThere: true,
});

export function placeSupplies(): readonly Supply[] {
  return houses.flatMap(({ x, z }, house) => {
    const storeys = countStoreys(house);
    const roof = storeys * houseSize.height;
    const upper = Array.from({ length: storeys - 1 }, (_, index) =>
      lay(index % 2 === 0 ? "drink" : "medkit", x, (index + 1) * houseSize.height, z + 2),
    );
    return [
      lay("drink", x - 2, 0, z - 2),
      ...(house % bagEvery === 0 ? [lay("bag", x - 2.4, 0, z + 1, 2)] : []),
      ...(storeys === tallest ? [lay("bag", x - 2, roof, z, 3)] : []),
      ...upper,
      lay("medkit", x, roof, z),
    ];
  });
}

const isBeside = ({ player }: BattleGame, { x, y, z }: Supply): boolean =>
  Math.abs(y - player.y) < sameFloor && Math.hypot(x - player.x, z - player.z) < takeReach;

export function takeSupplies(game: BattleGame): void {
  for (const item of game.supplies) {
    if (!item.isThere || !isBeside(game, item)) continue;
    if (item.kind === "bag") {
      if (item.level <= game.bagLevel) continue;
      game.bagLevel = item.level;
    } else {
      const carried = item.kind === "medkit" ? "medkits" : "drinks";
      if (game[carried] >= carryLimit(game.bagLevel)[item.kind]) continue;
      game[carried] += 1;
    }
    item.isThere = false;
  }
}

function heal(game: BattleGame, kind: "medkit" | "drink"): void {
  const carried = kind === "medkit" ? "medkits" : "drinks";
  const { player } = game;
  if (game[carried] === 0 || player.life === 0 || player.life === fullLife) return;
  game[carried] -= 1;
  player.life = Math.min(fullLife, player.life + healing[kind]);
}

export function useMedkit(game: BattleGame): void {
  heal(game, "medkit");
}

export function useDrink(game: BattleGame): void {
  heal(game, "drink");
}
