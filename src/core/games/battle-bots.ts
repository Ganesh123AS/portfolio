import { readPace } from "./battle-land";
import { type BattleLevel, readBattleLevel } from "./battle-levels";
import { canSee, findHouse, houses, houseSize, mapSize, type Spot } from "./battle-map";
import { reachPanes } from "./battle-openings";
import { hurtPlayer, settle, walk } from "./battle-player";
import { alertBot, addTracer, dropBot, hurtBot, readStandoff } from "./battle-shooting";
import {
  type Bot,
  type BattleGame,
  type Soldier,
  type Vehicle,
  way,
  eye,
  headHeight,
  goal,
  between,
  yawTowards,
} from "./battle-state";
import { keepFromCars, reachCars, vehicleRules } from "./battle-vehicles";
import { fightFrom, restBot, takeCover } from "./battle-wits";
import { isInNextZone, isInZone } from "./battle-zone";
import { type Random } from "./games";

const aimHeights = [1.15, 1.7] as const;

const shownTime = 2;

const heardFrom = 26;

const loudFrom = 4;

const knockFrom = 6;

const botRadius = 0.45;

const lastFew = 3;

const nearestLooked = 4;

const rivalSkill = 0.055;

const rivalDamage = 5;

const restReach = 0.8;

const zoneRoom = 2;

const hurrySpeed = 7.5;

const doorHalf = 0.7;

const doorstep = houseSize.halfDepth + 2.5;

const highestStep = 0.5;

const isOutside = ({ zone }: BattleGame, { x, z }: Bot): boolean => !isInZone(zone, x, z, zoneRoom);

function chooseGoal(bot: Bot, game: BattleGame, hunting: number, random: Random): void {
  const { zone, player } = game;
  const next = { x: zone.toX, z: zone.toZ };
  const isHunting = random() < hunting;
  const angle = random() * Math.PI * 2;
  const away = isHunting ? 10 : Math.sqrt(random()) * Math.min(34, zone.toRadius * 0.8);
  const from = isHunting ? player : isInNextZone(zone, bot.x, bot.z, 3) ? bot : next;
  bot.goalX = Math.min(mapSize.halfX, Math.max(-mapSize.halfX, from.x + Math.cos(angle) * away));
  bot.goalZ = Math.min(mapSize.halfZ, Math.max(-mapSize.halfZ, from.z + Math.sin(angle) * away));
}

function notices(bot: Bot, foe: Soldier, game: BattleGame, { sight }: BattleLevel): boolean {
  const awayX = foe.x - bot.x;
  const awayZ = foe.z - bot.z;
  const distance = Math.hypot(awayX, awayZ);
  if (foe.life === 0 || distance > sight) return false;
  const facing = (-Math.sin(bot.yaw) * awayX - Math.cos(bot.yaw) * awayZ) / Math.max(1, distance);
  if (bot.alertFor === 0 && distance > 7 && facing < 0.35) return false;
  Object.assign(eye, { x: bot.x, y: bot.y + headHeight, z: bot.z });
  const shown = aimHeights.find((height) => {
    Object.assign(goal, { x: foe.x, y: foe.y + height, z: foe.z });
    if (!canSee(eye, goal)) return false;
    way.x = goal.x - eye.x;
    way.y = goal.y - eye.y;
    way.z = goal.z - eye.z;
    return reachPanes(game, eye, way, 1).distance >= 1 && reachCars(game, eye, way, 1) >= 1;
  });
  if (shown === undefined) return false;
  bot.aimHeight = shown;
  return true;
}

function findFoe(bot: Bot, game: BattleGame, level: BattleLevel): Soldier | undefined {
  const awayFrom = (other: Soldier): number => Math.hypot(other.x - bot.x, other.z - bot.z);
  return [game.player, ...game.bots]
    .filter((other) => other !== bot && other.life > 0 && awayFrom(other) < level.sight)
    .sort((first, second) => awayFrom(first) - awayFrom(second))
    .slice(0, nearestLooked)
    .find((other) => notices(bot, other, game, level));
}

function goAround(bot: Bot, { zone }: BattleGame, random: Random): void {
  const ahead = Math.atan2(zone.z - bot.z, zone.x - bot.x);
  const angle = ahead + between(1, 2.4, random) * (random() < 0.5 ? -1 : 1);
  bot.detourFor = between(1.5, 3.5, random);
  bot.goalX = bot.x + Math.cos(angle) * 16;
  bot.goalZ = bot.z + Math.sin(angle) * 16;
}

function think(bot: Bot, game: BattleGame, level: BattleLevel, random: Random): void {
  bot.thinkIn = between(0.2, 0.4, random);
  bot.foe = findFoe(bot, game, level);
  bot.isSeeing = bot.foe !== undefined;
  const mustLeave = isOutside(game, bot);
  const isStuck = Math.hypot(bot.x - bot.lastX, bot.z - bot.lastZ) < 0.25;
  if (bot.foe !== undefined) {
    alertBot(bot, bot.foe);
    if (random() < level.wits * 0.3) bot.side = -bot.side;
  }
  takeCover(bot, game.zone, level, random);
  const isResting = bot.coverFor > 0 && !mustLeave;
  if (isStuck && !isResting && (mustLeave || !bot.isSeeing)) {
    goAround(bot, game, random);
  } else if (!isResting && bot.detourFor === 0 && (mustLeave || !bot.isSeeing)) {
    const isThere = Math.hypot(bot.goalX - bot.x, bot.goalZ - bot.z) < 2;
    const isLost = !isInNextZone(game.zone, bot.goalX, bot.goalZ, zoneRoom);
    const hunting = mustLeave ? 0 : game.left <= lastFew ? 1 : level.hunting;
    if (isThere || isLost) chooseGoal(bot, game, hunting, random);
  }
  bot.lastX = bot.x;
  bot.lastZ = bot.z;
}

function hurtRival(game: BattleGame, bot: Bot, rival: Bot, damage: number): void {
  rival.life = Math.max(0, rival.life - damage);
  rival.calmFor = 0;
  alertBot(rival, bot);
  if (rival.life === 0) dropBot(game, rival);
}

function fireBot(
  game: BattleGame,
  bot: Bot,
  foe: Soldier,
  level: BattleLevel,
  random: Random,
): void {
  const { player } = game;
  const isPlayer = foe === player;
  const distance = Math.hypot(foe.x - bot.x, foe.z - bot.z);
  const skill = isPlayer ? level.accuracy : rivalSkill;
  const chance = skill * Math.max(0.25, 1 - distance / 70) * (foe.isMoving ? 0.65 : 1);
  const isHit = random() < chance;
  const miss = isHit ? 0 : between(0.7, 1.6, random) * (random() < 0.5 ? -1 : 1);
  bot.shootIn = level.shotEvery * between(0.8, 1.3, random);
  bot.shownFor = shownTime;
  goal.x = foe.x + Math.cos(bot.yaw) * miss;
  goal.y = foe.y + (isHit ? bot.aimHeight : between(0.6, 2, random));
  goal.z = foe.z - Math.sin(bot.yaw) * miss;
  addTracer(game, bot, goal, true);
  if (!isHit) return;
  if (isPlayer) {
    const shelter = game.riding ? vehicleRules[game.riding.kind].shelter : 1;
    hurtPlayer(game, Math.max(1, Math.round(level.damage * shelter)));
    return;
  }
  const rival = game.bots.find((other) => other === foe);
  if (rival !== undefined) hurtRival(game, bot, rival, rivalDamage);
}

function turnBot(bot: Bot, awayX: number, awayZ: number, seconds: number): void {
  const turn = yawTowards(awayX, awayZ) - bot.yaw;
  bot.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, seconds * 9);
}

function findWay(bot: Bot): Readonly<Spot> {
  const target = { x: bot.goalX, z: bot.goalZ };
  const inside = findHouse(bot.x, bot.z, 0.3);
  const house = houses[inside];
  if (house === undefined || findHouse(target.x, target.z) === inside) return target;
  if (Math.abs(bot.x - house.x) > doorHalf) return { x: house.x, z: bot.z };
  return { x: house.x, z: house.z + (target.z < house.z ? -doorstep : doorstep) };
}

function moveBot(bot: Bot, game: BattleGame, level: BattleLevel, seconds: number): void {
  const mustLeave = isOutside(game, bot);
  const { foe } = bot;
  const isResting = bot.coverFor > 0 && !mustLeave;
  const isFighting = foe !== undefined && !mustLeave && !isResting;
  const target = isFighting ? foe : findWay(bot);
  const awayX = target.x - bot.x;
  const awayZ = target.z - bot.z;
  const distance = Math.max(0.01, Math.hypot(awayX, awayZ));
  const standoff = isFighting ? readStandoff(bot, foe) : 0;
  const retreat = standoff > 0 ? -0.6 : -0.2;
  const ahead = isFighting
    ? distance > Math.max(fightFrom[bot.gun], standoff)
      ? 0.7
      : retreat
    : 1;
  const side = isFighting ? bot.side * 0.6 : 0;
  const pace = readPace(bot.x, bot.z) * (mustLeave ? hurrySpeed : level.speed);
  const step = (pace * seconds) / distance;
  if (foe !== undefined) turnBot(bot, foe.x - bot.x, foe.z - bot.z, seconds);
  else turnBot(bot, awayX, awayZ, seconds);
  bot.isMoving = !isResting || distance > restReach;
  settle(bot, seconds);
  if (!bot.isMoving) return;
  const { x, y, z } = bot;
  walk(
    bot,
    (awayX * ahead - awayZ * side) * step,
    (awayZ * ahead + awayX * side) * step,
    game.vehicles,
  );
  if (bot.y > y + 0.001 && bot.y > highestStep) Object.assign(bot, { x, y, z });
}

export function hurtOutsideBots(game: BattleGame, damage: number): void {
  for (const bot of game.bots) {
    if (bot.life === 0 || game.isWon || isInZone(game.zone, bot.x, bot.z)) continue;
    bot.life = Math.max(0, bot.life - damage);
    if (bot.life > 0) continue;
    dropBot(game, bot);
  }
}

export function meetBots(game: BattleGame, vehicle: Vehicle): void {
  if (vehicle.kind !== "car") return;
  const speed = Math.abs(vehicle.speed);
  if (speed < loudFrom) return;
  for (const bot of game.bots) {
    if (bot.life === 0) continue;
    if (Math.hypot(bot.x - vehicle.x, bot.z - vehicle.z) > heardFrom) continue;
    alertBot(bot, game.player);
    goal.x = bot.x;
    goal.z = bot.z;
    keepFromCars(goal, botRadius, [vehicle]);
    const isTouched = goal.x !== bot.x || goal.z !== bot.z;
    if (isTouched && speed >= knockFrom) hurtBot(game, bot, bot.life, false);
  }
}

export function stepBots(game: BattleGame, seconds: number, random: Random): void {
  const level = readBattleLevel(game.difficulty);
  let attacking = 0;
  for (const bot of game.bots) {
    bot.shownFor = Math.max(0, bot.shownFor - seconds);
    if (bot.life === 0) {
      bot.fallenFor += seconds;
      continue;
    }
    bot.alertFor = Math.max(0, bot.alertFor - seconds);
    bot.detourFor = Math.max(0, bot.detourFor - seconds);
    restBot(bot, seconds);
    bot.thinkIn -= seconds;
    if (bot.thinkIn <= 0) think(bot, game, level, random);
    moveBot(bot, game, level, seconds);
    bot.seenFor = bot.isSeeing ? bot.seenFor + seconds : 0;
    bot.shootIn = Math.max(0, bot.shootIn - seconds);
    const { foe } = bot;
    if (foe === undefined || foe.life === 0 || bot.seenFor < level.reaction) continue;
    if (foe === game.player) {
      if (attacking >= level.attackers) continue;
      attacking += 1;
    }
    if (bot.shootIn === 0) fireBot(game, bot, foe, level, random);
  }
}
