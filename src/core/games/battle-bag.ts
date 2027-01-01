import { countStoreys, houses, houseSize, keepOutside, type Spot } from "./battle-map";
import type { BattleGame, Supply, SupplyKind } from "./battle-state";
import { fullLife } from "./life";

export const carryLimit = { medkit: 3, drink: 5 } as const;

export const healing = { medkit: 70, drink: 25 } as const;

const takeReach = 1.2;
const sameFloor = 1;
const bagEvery = 4;

const lay = (kind: SupplyKind, x: number, y: number, z: number): Supply => ({
  kind,
  x,
  y,
  z,
  isThere: true,
});

export function placeSupplies(start: Readonly<Spot>): readonly Supply[] {
  const nearby = { x: start.x - 1.8, z: start.z };
  keepOutside(nearby, 0.4);
  return [
    lay("bag", nearby.x, 0, nearby.z),
    ...houses.flatMap(({ x, z }, house) => {
      const roof = countStoreys(house) * houseSize.height;
      const upper = Array.from({ length: countStoreys(house) - 1 }, (_, index) =>
        lay(index % 2 === 0 ? "drink" : "medkit", x, (index + 1) * houseSize.height, z + 2),
      );
      return [
        lay("drink", x - 2, 0, z - 2),
        ...(house % bagEvery === 0 ? [lay("bag", x - 2.4, 0, z + 1)] : []),
        ...upper,
        lay("medkit", x, roof, z),
      ];
    }),
  ];
}

const isBeside = ({ player }: BattleGame, { x, y, z }: Supply): boolean =>
  Math.abs(y - player.y) < sameFloor && Math.hypot(x - player.x, z - player.z) < takeReach;

export function needsBag(game: BattleGame): boolean {
  if (game.hasBag) return false;
  return game.supplies.some((item) => item.isThere && item.kind !== "bag" && isBeside(game, item));
}

export function takeSupplies(game: BattleGame): void {
  for (const item of game.supplies) {
    if (!item.isThere || !isBeside(game, item)) continue;
    if (item.kind === "bag") {
      if (game.hasBag) continue;
      game.hasBag = true;
    } else {
      const carried = item.kind === "medkit" ? "medkits" : "drinks";
      if (!game.hasBag || game[carried] >= carryLimit[item.kind]) continue;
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
