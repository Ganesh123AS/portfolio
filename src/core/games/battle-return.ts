import { loadGun } from "./battle-guns";
import { openSpots, type Spot } from "./battle-map";
import { type BattleGame, type Bot, endTime } from "./battle-state";
import { isInZone } from "./battle-zone";
import type { Random } from "./games";
import { fullLife } from "./life";
import { shuffle } from "./shuffle";

export const returnUntil = 120;

export const firstMagazines = 3;

const returnWait = 4;
const safeAway = 28;
const zoneRoom = 6;

const fresh = { y: 0, life: fullLife, stride: 0, isMoving: false, fallenFor: 0 } as const;

function findFreeSpot(game: BattleGame, random: Random): Readonly<Spot> {
  const spots = shuffle(openSpots, random).filter(({ x, z }) =>
    isInZone(game.zone, x, z, zoneRoom),
  );
  const others = [game.player, ...game.bots].filter(({ life }) => life > 0);
  const safe = spots.find(({ x, z }) =>
    others.every((other) => Math.hypot(other.x - x, other.z - z) > safeAway),
  );
  return safe ?? spots[0] ?? game.zone;
}

export const isWaiting = ({ returnIn }: { readonly returnIn: number }): boolean => returnIn > 0;

export function losePlayer(game: BattleGame): void {
  if (game.clock < returnUntil && !game.hasReturned) game.returnIn = returnWait;
  else game.endFor = endTime;
}

export function loseBot(game: BattleGame, bot: Bot): void {
  if (game.clock < returnUntil && !bot.hasReturned) bot.returnIn = returnWait;
}

function returnPlayer(game: BattleGame, random: Random): void {
  const { x, z } = findFreeSpot(game, random);
  Object.assign(game.player, { ...fresh, x, z, gun: "m416" });
  game.guns.splice(1);
  game.guns[0] = loadGun("m416", firstMagazines);
  Object.assign(game, {
    hasReturned: true,
    slot: 0,
    bagLevel: 1,
    medkits: 0,
    drinks: 0,
    reloadFor: 0,
    shootIn: 0,
    switchFor: 0,
    outsideFor: 0,
    isAirborne: false,
    rise: 0,
    isScoped: false,
    scopeStep: 0,
  });
}

function returnBot(game: BattleGame, bot: Bot, random: Random): void {
  const { x, z } = findFreeSpot(game, random);
  Object.assign(bot, { ...fresh, x, z, goalX: x, goalZ: z, lastX: x, lastZ: z });
  Object.assign(bot, { hasReturned: true, alertFor: 0, seenFor: 0, detourFor: 0, isSeeing: false });
  Object.assign(bot, { coverFor: 0, coverAgainIn: 0, calmFor: 0, medkits: 1 });
  bot.foe = undefined;
  bot.threat = undefined;
  game.left += 1;
}

export function bringBack(game: BattleGame, seconds: number, random: Random): void {
  if (isWaiting(game)) {
    game.returnIn = Math.max(0, game.returnIn - seconds);
    if (game.returnIn === 0) returnPlayer(game, random);
  }
  for (const bot of game.bots) {
    if (!isWaiting(bot)) continue;
    bot.returnIn = Math.max(0, bot.returnIn - seconds);
    if (bot.returnIn === 0) returnBot(game, bot, random);
  }
}
