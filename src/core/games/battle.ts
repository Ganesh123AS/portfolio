import {
  type CarriedGun,
  type GunName,
  gunNames,
  type GunRules,
  gunRules,
  loadGun,
  scopedFrom,
} from "./battle-guns";
import { type BattleLevel, botCount, readBattleLevel } from "./battle-levels";
import {
  canSee,
  castRay,
  houses,
  keepClear,
  mapSize,
  openSpots,
  type Point,
  type Spot,
} from "./battle-map";
import { isInZone, openZone, shrinkZone, type Zone } from "./battle-zone";
import type { Random } from "./games";
import { fullLife } from "./life";
import { shuffle } from "./shuffle";

export interface Soldier extends Spot {
  yaw: number;
  life: number;
  stride: number;
  isMoving: boolean;
  fallenFor: number;
  gun: GunName;
}

export interface Bot extends Soldier {
  goalX: number;
  goalZ: number;
  lastX: number;
  lastZ: number;
  thinkIn: number;
  alertFor: number;
  seenFor: number;
  isSeeing: boolean;
  shootIn: number;
  shownFor: number;
  side: number;
}

export interface Tracer {
  readonly from: Point;
  readonly to: Point;
  left: number;
  isFromBot: boolean;
}

export interface Puff extends Point {
  left: number;
}

export interface GroundGun extends Spot {
  gun: CarriedGun;
  isThere: boolean;
}

export interface Loot extends Spot {
  readonly magazines: number;
  readonly life: number;
  isThere: boolean;
  backIn: number;
}

export interface BattleGame {
  readonly player: Soldier;
  readonly bots: readonly Bot[];
  readonly zone: Zone;
  readonly camera: Point;
  readonly tracers: readonly Tracer[];
  readonly puffs: readonly Puff[];
  readonly loot: readonly Loot[];
  readonly groundGuns: readonly GroundGun[];
  readonly guns: [CarriedGun, CarriedGun];
  slot: 0 | 1;
  switchFor: number;
  isScoped: boolean;
  scopeStep: number;
  zoom: number;
  pitch: number;
  nextTracer: number;
  nextPuff: number;
  isAiming: boolean;
  isTouch: boolean;
  lootTaken: number;
  lastLoot: Pick<Loot, "life">;
  reloadFor: number;
  shootIn: number;
  left: number;
  heads: number;
  shotsLanded: number;
  hits: number;
  lastDamage: number;
  outsideFor: number;
  endFor: number;
  isWon: boolean;
  isOver: boolean;
}

export interface Orders {
  readonly moveX: number;
  readonly moveY: number;
  readonly isFiring: boolean;
  readonly isAiming: boolean;
  readonly isTouch: boolean;
}

export const tracerTime = 0.09;
export const puffTime = 0.35;
export const headHeight = 1.62;
const muzzleHeight = 1.42;
const chestHeight = 1.15;
const headRadius = 0.23;
const bodyRadius = 0.42;
const bodyTop = 1.45;
const touchHelp = 0.22;
const soldierRadius = 0.45;
const highestPitch = 0.6;
const playerSpeed = 6.4;
const aimingSpeed = 3.6;
const range = 220;
const switchTime = 0.4;
const takeReach = 2;
const movingSpread = 2;
const firstMagazines = 3;
const groundMagazines = 2;
const botLoot = { magazines: 1, life: 30 } as const;
const houseLoot = { magazines: 2, life: 0 } as const;
const houseLootBack = 40;
const lootReach = 1.4;
const botGap = 20;
const zoneDamage = 4;
const endTime = 1.4;
const safeStart = 30;
const heardFrom = 34;
const keepAway = 11;
const tracerCount = 32;
const puffCount = 24;
const shownTime = 2;
const alertTime = 6;

const between = (low: number, high: number, random: Random): number =>
  low + random() * (high - low);

const createPoint = (): Point => ({ x: 0, y: 0, z: 0 });

const yawTowards = (awayX: number, awayZ: number): number => Math.atan2(-awayX, -awayZ);

const pickGun = (index: number): GunName => gunNames[index % gunNames.length] ?? "m416";

function createSoldier({ x, z }: Readonly<Spot>, yaw: number, gun: GunName): Soldier {
  return { x, z, yaw, life: fullLife, stride: 0, isMoving: false, fallenFor: 0, gun };
}

function spreadBots(
  spots: readonly Readonly<Spot>[],
  start: Readonly<Spot>,
): readonly Readonly<Spot>[] {
  const far = spots.filter(({ x, z }) => Math.hypot(x - start.x, z - start.z) > safeStart);
  const chosen: Readonly<Spot>[] = [];
  for (const spot of far) {
    if (chosen.every(({ x, z }) => Math.hypot(x - spot.x, z - spot.z) > botGap)) chosen.push(spot);
  }
  const others = far.filter((spot) => !chosen.includes(spot));
  return [...chosen, ...others].slice(0, botCount);
}

export function startBattle(random: Random): BattleGame {
  const spots = shuffle(openSpots, random);
  const start = spots.find(({ z }) => Math.abs(z) > 70) ?? { x: 0, z: 112 };
  const places = spreadBots(spots, start);
  const game: BattleGame = {
    player: createSoldier(start, yawTowards(-start.x, -start.z), "m416"),
    bots: places.map((spot, index) => ({
      ...createSoldier(spot, random() * Math.PI * 2, pickGun(index)),
      goalX: spot.x,
      goalZ: spot.z,
      lastX: spot.x,
      lastZ: spot.z,
      thinkIn: random() * 0.5,
      alertFor: 0,
      seenFor: 0,
      isSeeing: false,
      shootIn: 0,
      shownFor: 0,
      side: random() < 0.5 ? -1 : 1,
    })),
    zone: openZone(),
    camera: createPoint(),
    tracers: Array.from({ length: tracerCount }, () => ({
      from: createPoint(),
      to: createPoint(),
      left: 0,
      isFromBot: false,
    })),
    puffs: Array.from({ length: puffCount }, () => ({ ...createPoint(), left: 0 })),
    loot: [
      ...places.map(() => ({ x: 0, z: 0, ...botLoot, isThere: false, backIn: 0 })),
      ...houses.map(({ x, z }) => ({ x, z, ...houseLoot, isThere: true, backIn: 0 })),
    ],
    pitch: -0.06,
    nextTracer: 0,
    nextPuff: 0,
    isAiming: false,
    isTouch: false,
    groundGuns: [
      ...places.map((_, index) => ({
        x: 0,
        z: 0,
        gun: loadGun(pickGun(index), 1),
        isThere: false,
      })),
      ...houses.map(({ x, z }, index) => ({
        x: x + 2.4,
        z,
        gun: loadGun(pickGun(index + 1), groundMagazines),
        isThere: true,
      })),
    ],
    guns: [loadGun("m416", firstMagazines), loadGun("s12k", firstMagazines)],
    slot: 0,
    switchFor: 0,
    isScoped: false,
    scopeStep: 0,
    zoom: 1,
    lootTaken: 0,
    lastLoot: houseLoot,
    reloadFor: 0,
    shootIn: 0,
    left: botCount,
    heads: 0,
    shotsLanded: 0,
    hits: 0,
    lastDamage: 0,
    outsideFor: 0,
    endFor: 0,
    isWon: false,
    isOver: false,
  };
  placeCamera(game);
  return game;
}

export function turnPlayer(game: BattleGame, yaw: number, pitch: number): void {
  if (game.player.life === 0) return;
  game.player.yaw += yaw;
  game.pitch = Math.min(highestPitch, Math.max(-highestPitch, game.pitch + pitch));
}

export function readGun({ guns, slot }: BattleGame): CarriedGun {
  return guns[slot];
}

export function readRules(game: BattleGame): GunRules {
  return gunRules[readGun(game).name];
}

export function reloadGun(game: BattleGame): void {
  const { ammo, spare } = readGun(game);
  const { magazine, reload } = readRules(game);
  if (game.reloadFor > 0 || ammo === magazine || spare === 0) return;
  game.reloadFor = reload;
}

function holdGun(game: BattleGame): void {
  game.player.gun = readGun(game).name;
  game.reloadFor = 0;
  game.shootIn = 0;
  game.switchFor = switchTime;
  game.isScoped = false;
  game.scopeStep = 0;
}

export function switchGun(game: BattleGame, slot: 0 | 1 = game.slot === 0 ? 1 : 0): void {
  if (slot === game.slot || game.player.life === 0) return;
  game.slot = slot;
  holdGun(game);
}

export function findGroundGun({ groundGuns, player }: BattleGame): GroundGun | undefined {
  let nearest: GroundGun | undefined;
  let reach = takeReach;
  for (const item of groundGuns) {
    if (!item.isThere) continue;
    const away = Math.hypot(item.x - player.x, item.z - player.z);
    if (away >= reach) continue;
    nearest = item;
    reach = away;
  }
  return nearest;
}

export function takeGun(game: BattleGame): void {
  const found = findGroundGun(game);
  if (found === undefined || game.player.life === 0) return;
  const { gun } = found;
  const own = game.guns.find(({ name }) => name === gun.name);
  if (own !== undefined) {
    own.spare += gun.ammo + gun.spare;
    found.isThere = false;
    return;
  }
  found.gun = readGun(game);
  game.guns[game.slot] = gun;
  holdGun(game);
}

export function moveScope(game: BattleGame): void {
  const { scopes } = readRules(game);
  if (!game.isScoped) {
    game.isScoped = true;
    game.scopeStep = 0;
  } else if (game.scopeStep < scopes.length - 1) {
    game.scopeStep += 1;
  } else {
    game.isScoped = false;
    game.scopeStep = 0;
  }
}

export function changeZoom(game: BattleGame, change: 1 | -1): void {
  const { scopes } = readRules(game);
  game.scopeStep = Math.min(scopes.length - 1, Math.max(0, game.scopeStep + change));
}

export function scoreBattle({ left, heads, isWon, player }: BattleGame): number {
  return (botCount - left) * 100 + heads * 50 + (isWon ? 500 + player.life * 5 : 0);
}

const way: Point = createPoint();
const eye: Point = createPoint();
const goal: Point = createPoint();

function lookAlong(yaw: number, pitch: number): void {
  way.x = -Math.sin(yaw) * Math.cos(pitch);
  way.y = Math.sin(pitch);
  way.z = -Math.cos(yaw) * Math.cos(pitch);
}

function placeCamera({ player, pitch, camera, isAiming, zoom }: BattleGame): void {
  if (zoom >= scopedFrom) {
    camera.x = player.x;
    camera.y = headHeight;
    camera.z = player.z;
    return;
  }
  const back = isAiming ? 1.7 : 3.3;
  const side = isAiming ? 0.55 : 0.7;
  lookAlong(player.yaw, pitch);
  const awayX = Math.cos(player.yaw) * side - way.x * back;
  const awayY = 0.3 - way.y * back;
  const awayZ = -Math.sin(player.yaw) * side - way.z * back;
  eye.x = player.x;
  eye.y = headHeight;
  eye.z = player.z;
  way.x = awayX;
  way.y = awayY;
  way.z = awayZ;
  const share = Math.max(0.05, Math.min(1, castRay(eye, way, 1.12) - 0.12));
  camera.x = eye.x + awayX * share;
  camera.y = Math.max(0.3, eye.y + awayY * share);
  camera.z = eye.z + awayZ * share;
}

function addPuff(game: BattleGame, { x, y, z }: Point): void {
  const puff = game.puffs[game.nextPuff];
  if (puff === undefined) return;
  Object.assign(puff, { x, y, z, left: puffTime });
  game.nextPuff = (game.nextPuff + 1) % puffCount;
}

function addTracer(game: BattleGame, shooter: Soldier, to: Point, isFromBot: boolean): void {
  const tracer = game.tracers[game.nextTracer];
  if (tracer === undefined) return;
  const [sin, cos] = [Math.sin(shooter.yaw), Math.cos(shooter.yaw)];
  tracer.from.x = shooter.x + cos * 0.24 - sin * 0.95;
  tracer.from.y = muzzleHeight;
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
  const aim: Aim = { bot: undefined, distance: castRay(from, ray, range), isHead: false };
  const help = game.isTouch ? touchHelp : 0;
  for (const bot of game.bots) {
    if (bot.life === 0) continue;
    const awayX = bot.x - from.x;
    const awayZ = bot.z - from.z;
    const body = reachCircle(awayX, awayZ, ray, bodyRadius + help);
    if (body < nearest || body >= aim.distance) continue;
    const bodyY = from.y + ray.y * body;
    const head = reachCircle(awayX, awayZ, ray, headRadius);
    const isHead = head < aim.distance && Math.abs(from.y + ray.y * head - headHeight) < headRadius;
    if (!isHead && (bodyY < 0 || bodyY > bodyTop + help)) continue;
    aim.bot = bot;
    aim.distance = isHead ? head : body;
    aim.isHead = isHead;
  }
  return aim;
}

function alertBot(bot: Bot, { x, z }: Soldier): void {
  bot.alertFor = alertTime;
  bot.goalX = x;
  bot.goalZ = z;
}

function hurtBot(game: BattleGame, bot: Bot, isHead: boolean): void {
  const { head, body } = readRules(game);
  bot.life = Math.max(0, bot.life - (isHead ? head : body));
  game.shotsLanded += 1;
  alertBot(bot, game.player);
  if (bot.life > 0) return;
  bot.isMoving = false;
  game.left -= 1;
  if (isHead) game.heads += 1;
  const loot = game.loot[game.left];
  if (loot !== undefined) Object.assign(loot, { x: bot.x, z: bot.z, isThere: true });
  const dropped = game.groundGuns[game.bots.indexOf(bot)];
  if (dropped !== undefined) Object.assign(dropped, { x: bot.x + 0.8, z: bot.z, isThere: true });
  if (game.left > 0) return;
  game.isWon = true;
  game.endFor = endTime;
}

function firePlayer(game: BattleGame, random: Random): void {
  const { player, camera, pitch, bots } = game;
  lookAlong(player.yaw, pitch);
  const past =
    (player.x - camera.x) * way.x + (headHeight - camera.y) * way.y + (player.z - camera.z) * way.z;
  const { distance } = findTarget(game, camera, way, past);
  const rules = readRules(game);
  const loose = game.isAiming ? rules.aimSpread : rules.spread;
  const spread = loose * (player.isMoving ? movingSpread : 1);
  goal.x = camera.x + way.x * distance;
  goal.y = camera.y + way.y * distance;
  goal.z = camera.z + way.z * distance;
  eye.x = player.x;
  eye.y = muzzleHeight;
  eye.z = player.z;
  way.x = goal.x - eye.x;
  way.y = goal.y - eye.y;
  way.z = goal.z - eye.z;
  const length = Math.hypot(way.x, way.y, way.z);
  const [aimX, aimY, aimZ] = [way.x / length, way.y / length, way.z / length];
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
    if (aim.bot !== undefined) hurtBot(game, aim.bot, aim.isHead);
  }
  game.pitch = Math.min(highestPitch, game.pitch + rules.kick * (game.isAiming ? 0.5 : 1));
  for (const bot of bots) {
    const isNear = Math.hypot(bot.x - player.x, bot.z - player.z) < heardFrom;
    if (bot.life > 0 && isNear) alertBot(bot, player);
  }
}

function runGun(game: BattleGame, isFiring: boolean, seconds: number, random: Random): void {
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

function walk(soldier: Soldier, moveX: number, moveZ: number): void {
  soldier.x += moveX;
  soldier.z += moveZ;
  soldier.stride += Math.hypot(moveX, moveZ) * 2.1;
  keepClear(soldier, soldierRadius);
}

function movePlayer(
  { player, isAiming }: BattleGame,
  { moveX, moveY }: Orders,
  seconds: number,
): void {
  const length = Math.hypot(moveX, moveY);
  player.isMoving = length > 0.1;
  if (!player.isMoving) return;
  const step = ((isAiming ? aimingSpeed : playerSpeed) * seconds) / Math.max(1, length);
  const [sin, cos] = [Math.sin(player.yaw), Math.cos(player.yaw)];
  walk(player, (cos * moveX - sin * moveY) * step, (-sin * moveX - cos * moveY) * step);
}

function hurtPlayer(game: BattleGame, amount: number): void {
  const { player } = game;
  if (player.life === 0 || game.isWon) return;
  const damage = Math.min(player.life, amount);
  player.life -= damage;
  game.lastDamage = damage;
  game.hits += 1;
  if (player.life > 0) return;
  player.isMoving = false;
  game.endFor = endTime;
}

function chooseGoal(bot: Bot, game: BattleGame, hunting: number, random: Random): void {
  const { zone, player } = game;
  const isHunting = random() < hunting;
  const angle = random() * Math.PI * 2;
  const away = isHunting ? 10 : Math.sqrt(random()) * Math.min(26, zone.radius * 0.8);
  const from = isHunting ? player : isInZone(zone, bot.x, bot.z, 3) ? bot : zone;
  bot.goalX = Math.min(mapSize.halfX, Math.max(-mapSize.halfX, from.x + Math.cos(angle) * away));
  bot.goalZ = Math.min(mapSize.halfZ, Math.max(-mapSize.halfZ, from.z + Math.sin(angle) * away));
}

function notices(bot: Bot, { player }: BattleGame, { sight }: BattleLevel): boolean {
  const awayX = player.x - bot.x;
  const awayZ = player.z - bot.z;
  const distance = Math.hypot(awayX, awayZ);
  if (player.life === 0 || distance > sight) return false;
  const facing = (-Math.sin(bot.yaw) * awayX - Math.cos(bot.yaw) * awayZ) / Math.max(1, distance);
  if (bot.alertFor === 0 && distance > 7 && facing < 0.35) return false;
  Object.assign(eye, { x: bot.x, y: headHeight, z: bot.z });
  Object.assign(goal, { x: player.x, y: chestHeight, z: player.z });
  return canSee(eye, goal);
}

function think(bot: Bot, game: BattleGame, level: BattleLevel, random: Random): void {
  bot.thinkIn = between(0.2, 0.4, random);
  bot.isSeeing = notices(bot, game, level);
  if (bot.isSeeing) {
    alertBot(bot, game.player);
    if (random() < 0.2) bot.side = -bot.side;
  } else {
    const isStuck = Math.hypot(bot.x - bot.lastX, bot.z - bot.lastZ) < 0.25;
    const isThere = Math.hypot(bot.goalX - bot.x, bot.goalZ - bot.z) < 2;
    const isLost = !isInZone(game.zone, bot.goalX, bot.goalZ, 2);
    if (isStuck || isThere || isLost) chooseGoal(bot, game, isStuck ? 0 : level.hunting, random);
  }
  bot.lastX = bot.x;
  bot.lastZ = bot.z;
}

function fireBot(game: BattleGame, bot: Bot, level: BattleLevel, random: Random): void {
  const { player } = game;
  const distance = Math.hypot(player.x - bot.x, player.z - bot.z);
  const chance = level.accuracy * Math.max(0.25, 1 - distance / 70) * (player.isMoving ? 0.65 : 1);
  const isHit = random() < chance;
  const miss = isHit ? 0 : between(0.7, 1.6, random) * (random() < 0.5 ? -1 : 1);
  bot.shootIn = level.shotEvery * between(0.8, 1.3, random);
  bot.shownFor = shownTime;
  goal.x = player.x + Math.cos(bot.yaw) * miss;
  goal.y = isHit ? chestHeight : between(0.6, 2, random);
  goal.z = player.z - Math.sin(bot.yaw) * miss;
  addTracer(game, bot, goal, true);
  if (isHit) hurtPlayer(game, level.damage);
}

function turnBot(bot: Bot, awayX: number, awayZ: number, seconds: number): void {
  const turn = yawTowards(awayX, awayZ) - bot.yaw;
  bot.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, seconds * 9);
}

function moveBot(bot: Bot, game: BattleGame, level: BattleLevel, seconds: number): void {
  const awayX = (bot.isSeeing ? game.player.x : bot.goalX) - bot.x;
  const awayZ = (bot.isSeeing ? game.player.z : bot.goalZ) - bot.z;
  const distance = Math.max(0.01, Math.hypot(awayX, awayZ));
  const ahead = bot.isSeeing ? (distance > keepAway ? 0.7 : -0.2) : 1;
  const side = bot.isSeeing ? bot.side * 0.6 : 0;
  const step = (level.speed * seconds) / distance;
  turnBot(bot, awayX, awayZ, seconds);
  bot.isMoving = true;
  walk(bot, (awayX * ahead - awayZ * side) * step, (awayZ * ahead + awayX * side) * step);
}

function stepBots(game: BattleGame, seconds: number, random: Random): void {
  const level = readBattleLevel(game.left);
  let attacking = 0;
  for (const bot of game.bots) {
    bot.shownFor = Math.max(0, bot.shownFor - seconds);
    if (bot.life === 0) {
      bot.fallenFor += seconds;
      continue;
    }
    bot.alertFor = Math.max(0, bot.alertFor - seconds);
    bot.thinkIn -= seconds;
    if (bot.thinkIn <= 0) think(bot, game, level, random);
    moveBot(bot, game, level, seconds);
    bot.seenFor = bot.isSeeing ? bot.seenFor + seconds : 0;
    bot.shootIn = Math.max(0, bot.shootIn - seconds);
    if (bot.seenFor < level.reaction || attacking >= level.attackers) continue;
    attacking += 1;
    if (bot.shootIn === 0 && game.player.life > 0) fireBot(game, bot, level, random);
  }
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

function takeLoot(game: BattleGame, seconds: number): void {
  const { loot, player } = game;
  for (const item of loot) {
    if (!item.isThere) {
      if (item.backIn === 0) continue;
      item.backIn = Math.max(0, item.backIn - seconds);
      item.isThere = item.backIn === 0;
      continue;
    }
    if (Math.hypot(item.x - player.x, item.z - player.z) > lootReach) continue;
    item.isThere = false;
    if (item.life === 0) item.backIn = houseLootBack;
    player.life = Math.min(fullLife, player.life + item.life);
    for (const gun of game.guns) gun.spare += gunRules[gun.name].magazine * item.magazines;
    game.lastLoot = item;
    game.lootTaken += 1;
  }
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
