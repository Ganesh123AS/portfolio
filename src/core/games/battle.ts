import { stepBots } from "./battle-bots";
import { readRules } from "./battle-hand";
import { botCount } from "./battle-levels";
import { hurtPlayer, movePlayer, placeCamera, takeLoot } from "./battle-player";
import { runGun } from "./battle-shooting";
import { type BattleGame, type Orders } from "./battle-state";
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
export { turnPlayer } from "./battle-player";
export { tracerTime, puffTime } from "./battle-shooting";
export { startBattle } from "./battle-start";
export {
  type Soldier,
  type Bot,
  type Tracer,
  type Puff,
  type GroundGun,
  type Loot,
  type BattleGame,
  type Orders,
  headHeight,
} from "./battle-state";

const zoneDamage = 4;

export function scoreBattle({ left, heads, isWon, player }: BattleGame): number {
  return (botCount - left) * 100 + heads * 50 + (isWon ? 500 + player.life * 5 : 0);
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
  for (const tracer of game.tracers) tracer.left = Math.max(0, tracer.left - seconds);
  for (const puff of game.puffs) puff.left = Math.max(0, puff.left - seconds);
  if (game.player.life > 0) {
    game.isTouch = orders.isTouch;
    game.isAiming = (orders.isAiming || game.isScoped) && game.reloadFor === 0;
    game.zoom = game.isAiming ? (readRules(game).scopes[game.scopeStep] ?? 1) : 1;
    movePlayer(game, orders, seconds);
    placeCamera(game);
    runGun(game, orders.isFiring && !game.isWon, seconds, random);
    takeLoot(game, seconds);
  } else {
    game.player.fallenFor += seconds;
  }
  shrinkZone(game.zone, seconds, random);
  stepBots(game, seconds, random);
  checkZone(game, seconds);
  if (game.endFor === 0) return;
  game.endFor = Math.max(0, game.endFor - seconds);
  game.isOver = game.endFor === 0;
}
