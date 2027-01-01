import type { GunName } from "./battle-guns";
import type { BattleLevel } from "./battle-levels";
import { canSee, keepClear, type Point, type Spot } from "./battle-map";
import { type Bot, createPoint, headHeight, type Soldier } from "./battle-state";
import { isInZone, type Zone } from "./battle-zone";
import type { Random } from "./games";
import { fullLife } from "./life";

const hurtBelow = 50;
const coverTime = 5;
const coverPause = 9;
const coverSteps = [4, 7, 11] as const;
const directions = 12;
const calmNeeded = 2.5;
const healBelow = 65;
const healing = 50;

export const fightFrom: Readonly<Record<GunName, number>> = {
  m416: 16,
  awm: 34,
  groza: 12,
  s12k: 7,
};

const from: Point = createPoint();
const to: Point = createPoint();

function isHidden(spot: Readonly<Spot>, threat: Soldier): boolean {
  Object.assign(from, { x: threat.x, y: threat.y + headHeight, z: threat.z });
  Object.assign(to, { x: spot.x, y: 1.15, z: spot.z });
  return !canSee(from, to);
}

export function findCover(bot: Bot, threat: Soldier, zone: Zone): Readonly<Spot> | undefined {
  const start = Math.atan2(bot.z - threat.z, bot.x - threat.x);
  for (const step of coverSteps) {
    for (let index = 0; index < directions; index += 1) {
      const turn = Math.ceil(index / 2) * (index % 2 === 0 ? 1 : -1);
      const angle = start + (turn * Math.PI * 2) / directions;
      const spot = { x: bot.x + Math.cos(angle) * step, z: bot.z + Math.sin(angle) * step };
      keepClear(spot, 0.45);
      if (isInZone(zone, spot.x, spot.z, 2) && isHidden(spot, threat)) return spot;
    }
  }
  return undefined;
}

export function takeCover(bot: Bot, zone: Zone, level: BattleLevel, random: Random): void {
  const { threat } = bot;
  const isHurt = bot.life < hurtBelow && bot.calmFor < 1;
  if (!isHurt || threat === undefined || bot.coverFor > 0 || bot.coverAgainIn > 0) return;
  bot.coverAgainIn = coverPause;
  if (random() > level.wits) return;
  const spot = findCover(bot, threat, zone);
  if (spot === undefined) return;
  bot.coverFor = coverTime;
  bot.goalX = spot.x;
  bot.goalZ = spot.z;
}

export function restBot(bot: Bot, seconds: number): void {
  bot.coverFor = Math.max(0, bot.coverFor - seconds);
  bot.coverAgainIn = Math.max(0, bot.coverAgainIn - seconds);
  bot.calmFor += seconds;
  if (bot.medkits === 0 || bot.life >= healBelow || bot.calmFor < calmNeeded) return;
  bot.medkits -= 1;
  bot.life = Math.min(fullLife, bot.life + healing);
}
