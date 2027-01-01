import { readRules, readGun, reloadGun } from "./battle-hand";
import { type Point, castRay } from "./battle-map";
import { type Pane, reachPanes } from "./battle-openings";
import {
  type BattleGame,
  puffCount,
  type Soldier,
  tracerCount,
  type Bot,
  headHeight,
  endTime,
  lookAlong,
  way,
  goal,
  eye,
  between,
  highestPitch,
} from "./battle-state";
import { isWaiting, loseBot } from "./battle-return";
import { reachCars } from "./battle-vehicles";
import { type Random } from "./games";

export const tracerTime = 0.09;

export const puffTime = 0.35;

const muzzleHeight = 1.42;

const headRadius = 0.23;

const bodyRadius = 0.42;

const bodyTop = 1.45;

const touchHelp = 0.22;

const range = 220;

const movingSpread = 2;

const heardFrom = 34;

const alertTime = 6;

const raisedFrom = 2;

const standoffShare = 2.2;

const flankFrom = 16;

const flankTurn = 0.8;

const flankShare = 0.5;

function addPuff(game: BattleGame, { x, y, z }: Point): void {
  const puff = game.puffs[game.nextPuff];
  if (puff === undefined) return;
  Object.assign(puff, { x, y, z, left: puffTime });
  game.nextPuff = (game.nextPuff + 1) % puffCount;
}

export function addTracer(game: BattleGame, shooter: Soldier, to: Point, isFromBot: boolean): void {
  const tracer = game.tracers[game.nextTracer];
  if (tracer === undefined) return;
  const [sin, cos] = [Math.sin(shooter.yaw), Math.cos(shooter.yaw)];
  tracer.from.x = shooter.x + cos * 0.24 - sin * 0.95;
  tracer.from.y = shooter.y + muzzleHeight;
  tracer.from.z = shooter.z - sin * 0.24 - cos * 0.95;
  Object.assign(tracer.to, to);
  tracer.left = tracerTime;
  tracer.isFromBot = isFromBot;
  game.nextTracer = (game.nextTracer + 1) % tracerCount;
}

interface Aim {
  bot: Bot | undefined;
  distance: number;
  isHead: boolean;
  pane: Pane | undefined;
}

function reachCircle(awayX: number, awayZ: number, ray: Point, radius: number): number {
  const flat = ray.x * ray.x + ray.z * ray.z;
  const along = (awayX * ray.x + awayZ * ray.z) / flat;
  const missX = awayX - ray.x * along;
  const missZ = awayZ - ray.z * along;
  const spare = radius * radius - missX * missX - missZ * missZ;
  return spare < 0 ? Infinity : along - Math.sqrt(spare / flat);
}

function findTarget(game: BattleGame, from: Point, ray: Point, nearest: number): Aim {
  const wall = castRay(from, ray, range);
  const closed = reachPanes(game, from, ray, wall);
  const solid = closed.distance < nearest ? wall : closed.distance;
  const car = reachCars(game, from, ray, solid);
  const distance = car < nearest ? solid : car;
  const pane = distance === closed.distance ? closed.pane : undefined;
  const aim: Aim = { bot: undefined, distance, isHead: false, pane };
  const help = game.isTouch ? touchHelp : 0;
  for (const bot of game.bots) {
    if (bot.life === 0) continue;
    const awayX = bot.x - from.x;
    const awayZ = bot.z - from.z;
    const body = reachCircle(awayX, awayZ, ray, bodyRadius + help);
    if (body < nearest || body >= aim.distance) continue;
    const bodyY = from.y + ray.y * body - bot.y;
    const head = reachCircle(awayX, awayZ, ray, headRadius);
    const isHead =
      head < aim.distance && Math.abs(from.y + ray.y * head - bot.y - headHeight) < headRadius;
    if (!isHead && (bodyY < 0 || bodyY > bodyTop + help)) continue;
    aim.bot = bot;
    aim.pane = undefined;
    aim.distance = isHead ? head : body;
    aim.isHead = isHead;
  }
  return aim;
}

export const readStandoff = (bot: Soldier, target: Soldier): number => {
  const above = target.y - bot.y;
  return above > raisedFrom ? above * standoffShare : 0;
};

export function alertBot(bot: Bot, target: Soldier): void {
  bot.alertFor = alertTime;
  bot.threat = target;
  if (bot.coverFor > 0) return;
  const standoff = readStandoff(bot, target);
  const away = Math.hypot(bot.x - target.x, bot.z - target.z);
  const flank = !bot.isSeeing && away > flankFrom ? bot.side * flankTurn : 0;
  const angle = Math.atan2(bot.z - target.z, bot.x - target.x) + flank;
  const keep = Math.max(standoff, flank === 0 ? 0 : away * flankShare);
  bot.goalX = target.x + Math.cos(angle) * keep;
  bot.goalZ = target.z + Math.sin(angle) * keep;
}

export function hurtBot(game: BattleGame, bot: Bot, damage: number, isHead: boolean): void {
  bot.life = Math.max(0, bot.life - damage);
  bot.calmFor = 0;
  game.shotsLanded += 1;
  alertBot(bot, game.player);
  if (bot.life > 0) return;
  if (isHead) game.heads += 1;
  game.kills += 1;
  dropBot(game, bot);
}

export function dropBot(game: BattleGame, bot: Bot): void {
  bot.isMoving = false;
  game.left -= 1;
  loseBot(game, bot);
  const loot = game.loot[game.bots.indexOf(bot)];
  if (loot !== undefined) Object.assign(loot, { x: bot.x, y: bot.y, z: bot.z, isThere: true });
  const dropped = game.groundGuns[game.bots.indexOf(bot)];
  if (dropped !== undefined)
    Object.assign(dropped, { x: bot.x + 0.8, y: bot.y, z: bot.z, isThere: true });
  if (game.left > 0 || game.bots.some(isWaiting)) return;
  game.isWon = true;
  game.endFor = endTime;
}

function firePlayer(game: BattleGame, random: Random): void {
  const { player, camera, pitch, bots } = game;
  lookAlong(player.yaw, pitch);
  const past =
    (player.x - camera.x) * way.x +
    (player.y + headHeight - camera.y) * way.y +
    (player.z - camera.z) * way.z;
  const { distance } = findTarget(game, camera, way, past);
  const rules = readRules(game);
  const loose = game.isAiming ? rules.aimSpread : rules.spread;
  const spread = loose * (player.isMoving ? movingSpread : 1);
  goal.x = camera.x + way.x * distance;
  goal.y = camera.y + way.y * distance;
  goal.z = camera.z + way.z * distance;
  eye.x = player.x;
  eye.y = player.y + muzzleHeight;
  eye.z = player.z;
  way.x = goal.x - eye.x;
  way.y = goal.y - eye.y;
  way.z = goal.z - eye.z;
  const length = Math.hypot(way.x, way.y, way.z);
  const [aimX, aimY, aimZ] = [way.x / length, way.y / length, way.z / length];
  const struck = new Set<Pane>();
  for (let pellet = 0; pellet < rules.pellets; pellet += 1) {
    way.x = aimX + between(-spread, spread, random);
    way.y = aimY + between(-spread, spread, random);
    way.z = aimZ + between(-spread, spread, random);
    const aim = findTarget(game, eye, way, 0);
    const reach = Math.min(rules.range, aim.distance);
    goal.x = eye.x + way.x * reach;
    goal.y = eye.y + way.y * reach;
    goal.z = eye.z + way.z * reach;
    addTracer(game, player, goal, false);
    if (aim.distance >= rules.range) continue;
    addPuff(game, goal);
    if (aim.pane !== undefined) struck.add(aim.pane);
    if (aim.bot !== undefined) {
      hurtBot(game, aim.bot, aim.isHead ? rules.head : rules.body, aim.isHead);
    }
  }
  for (const pane of struck) pane.hits += 1;
  game.pitch = Math.min(highestPitch, game.pitch + rules.kick * (game.isAiming ? 0.5 : 1));
  for (const bot of bots) {
    const isNear = Math.hypot(bot.x - player.x, bot.z - player.z) < heardFrom;
    if (bot.life > 0 && isNear) alertBot(bot, player);
  }
}

export function runGun(game: BattleGame, isFiring: boolean, seconds: number, random: Random): void {
  const gun = readGun(game);
  const { magazine, shotEvery } = readRules(game);
  game.shootIn = Math.max(0, game.shootIn - seconds);
  game.switchFor = Math.max(0, game.switchFor - seconds);
  if (game.switchFor > 0) return;
  if (game.reloadFor > 0) {
    game.reloadFor = Math.max(0, game.reloadFor - seconds);
    if (game.reloadFor > 0) return;
    const taken = Math.min(magazine - gun.ammo, gun.spare);
    gun.ammo += taken;
    gun.spare -= taken;
    return;
  }
  if (gun.ammo === 0) reloadGun(game);
  if (!isFiring || game.shootIn > 0 || gun.ammo === 0) return;
  game.shootIn = shotEvery;
  gun.ammo -= 1;
  firePlayer(game, random);
}
