import { takeSupplies } from "./battle-bag";
import { hurtOutsideBots, meetBots, stepBots } from "./battle-bots";
import { readRules } from "./battle-hand";
import { moveDoors } from "./battle-openings";
import { hurtPlayer, movePlayer, placeCamera, takeLoot } from "./battle-player";
import { bringBack } from "./battle-return";
import { runGun } from "./battle-shooting";
import { type BattleGame, type Orders } from "./battle-state";
import { driveVehicle, leaveVehicle } from "./battle-vehicles";
import { isInZone, shrinkZone } from "./battle-zone";
import { type Random } from "./games";

export {
  readGun,
  readRules,
  reloadGun,
  switchGun,
  findGroundGun,
  takeGun,
  moveScope,
  changeZoom,
} from "./battle-hand";
export { jump, readFallDamage } from "./battle-jump";
export { useMedkit, useDrink, carryLimit } from "./battle-bag";
export { turnPlayer } from "./battle-player";
export { tracerTime, puffTime } from "./battle-shooting";
export { bicycleCount, carCount, findVehicle, ride } from "./battle-vehicles";
export { startBattle } from "./battle-start";
export {
  type Soldier,
  type Bot,
  type Tracer,
  type Puff,
  type GroundGun,
  type Loot,
  type Supply,
  type SupplyKind,
  type Vehicle,
  type VehicleKind,
  type BattleGame,
  type Orders,
  headHeight,
} from "./battle-state";

const zoneDamage = 4;

export function scoreBattle({ kills, heads, isWon, player }: BattleGame): number {
  return kills * 100 + heads * 50 + (isWon ? 500 + player.life * 5 : 0);
}

function checkZone(game: BattleGame, seconds: number): void {
  if (isInZone(game.zone, game.player.x, game.player.z)) {
    game.outsideFor = 0;
    return;
  }
  const before = Math.floor(game.outsideFor);
  game.outsideFor += seconds;
  if (Math.floor(game.outsideFor) > before) hurtPlayer(game, zoneDamage);
}

export function stepBattle(
  game: BattleGame,
  orders: Orders,
  seconds: number,
  random: Random,
): void {
  if (game.isOver) return;
  game.clock += seconds;
  bringBack(game, seconds, random);
  for (const tracer of game.tracers) tracer.left = Math.max(0, tracer.left - seconds);
  for (const puff of game.puffs) puff.left = Math.max(0, puff.left - seconds);
  game.isSprinting = orders.isRunning === true && game.player.life > 0 && game.riding === undefined;
  if (game.player.life > 0) {
    game.isTouch = orders.isTouch;
    const { riding } = game;
    const isOnFoot = riding === undefined;
    if (!isOnFoot) game.isScoped = false;
    game.isAiming = isOnFoot && (orders.isAiming || game.isScoped) && game.reloadFor === 0;
    game.zoom = game.isAiming ? (readRules(game).scopes[game.scopeStep] ?? 1) : 1;
    if (isOnFoot) {
      movePlayer(game, orders, seconds);
    } else {
      driveVehicle(game, riding, orders, seconds);
      meetBots(game, riding);
    }
    placeCamera(game);
    runGun(game, isOnFoot && orders.isFiring && !game.isWon, seconds, random);
    takeLoot(game, seconds);
    takeSupplies(game);
  } else {
    leaveVehicle(game);
    game.player.fallenFor += seconds;
  }
  shrinkZone(game.zone, seconds, random);
  stepBots(game, seconds, random);
  moveDoors(game, seconds);
  checkZone(game, seconds);
  hurtOutsideBots(game, zoneDamage * seconds);
  if (game.endFor === 0) return;
  game.endFor = Math.max(0, game.endFor - seconds);
  game.isOver = game.endFor === 0;
}
