import { floorAt, houseSize } from "./battle-map";
import { hitsWindow } from "./battle-openings";
import type { BattleGame } from "./battle-state";

export const jumpSpeed = 6;

const gravity = 15;
const stepDown = 0.3;

const fallDamage = [
  { storeys: 4, damage: 30 },
  { storeys: 3, damage: 20 },
] as const;

export function readFallDamage(drop: number): number {
  const storeys = Math.round(drop / houseSize.height);
  return fallDamage.find((fall) => storeys >= fall.storeys)?.damage ?? 0;
}

export function jump(game: BattleGame): void {
  const { player, riding } = game;
  if (game.isAirborne || riding !== undefined || player.life === 0) return;
  game.isAirborne = true;
  game.leftFrom = player.y;
  game.rise = jumpSpeed;
}

export function fly(game: BattleGame, seconds: number): number {
  const { player } = game;
  const floor = floorAt(player.x, player.z, player.y);
  if (!game.isAirborne) {
    if (player.y - floor <= stepDown) {
      player.y = floor;
      return 0;
    }
    game.isAirborne = true;
    game.leftFrom = player.y;
    game.rise = 0;
  }
  game.rise -= gravity * seconds;
  const next = player.y + game.rise * seconds;
  if (game.rise > 0 || next > floor) {
    player.y = next;
    return 0;
  }
  player.y = floor;
  game.isAirborne = false;
  game.rise = 0;
  return readFallDamage(game.leftFrom - floor);
}

export const isStoppedByGlass = (game: BattleGame): boolean =>
  game.isAirborne && hitsWindow(game, game.player);
