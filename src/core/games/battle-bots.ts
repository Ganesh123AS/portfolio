import { type BattleLevel, readBattleLevel } from "./battle-levels";
import { mapSize, canSee } from "./battle-map";
import { reachPanes } from "./battle-openings";
import { hurtPlayer, settle, walk } from "./battle-player";
import { alertBot, addTracer, hurtBot } from "./battle-shooting";
import {
  type Bot,
  type BattleGame,
  type Vehicle,
  way,
  eye,
  headHeight,
  goal,
  between,
  yawTowards,
} from "./battle-state";
import { keepFromCars, reachCars, vehicleRules } from "./battle-vehicles";
import { isInZone } from "./battle-zone";
import { type Random } from "./games";

const chestHeight = 1.15;

const keepAway = 11;

const shownTime = 2;

const heardFrom = 26;

const loudFrom = 4;

const knockFrom = 6;

const botRadius = 0.45;

function chooseGoal(bot: Bot, game: BattleGame, hunting: number, random: Random): void {
  const { zone, player } = game;
  const isHunting = random() < hunting;
  const angle = random() * Math.PI * 2;
  const away = isHunting ? 10 : Math.sqrt(random()) * Math.min(26, zone.radius * 0.8);
  const from = isHunting ? player : isInZone(zone, bot.x, bot.z, 3) ? bot : zone;
  bot.goalX = Math.min(mapSize.halfX, Math.max(-mapSize.halfX, from.x + Math.cos(angle) * away));
  bot.goalZ = Math.min(mapSize.halfZ, Math.max(-mapSize.halfZ, from.z + Math.sin(angle) * away));
}

function notices(bot: Bot, game: BattleGame, { sight }: BattleLevel): boolean {
  const { player } = game;
  const awayX = player.x - bot.x;
  const awayZ = player.z - bot.z;
  const distance = Math.hypot(awayX, awayZ);
  if (player.life === 0 || distance > sight) return false;
  const facing = (-Math.sin(bot.yaw) * awayX - Math.cos(bot.yaw) * awayZ) / Math.max(1, distance);
  if (bot.alertFor === 0 && distance > 7 && facing < 0.35) return false;
  Object.assign(eye, { x: bot.x, y: bot.y + headHeight, z: bot.z });
  Object.assign(goal, { x: player.x, y: player.y + chestHeight, z: player.z });
  if (!canSee(eye, goal)) return false;
  way.x = goal.x - eye.x;
  way.y = goal.y - eye.y;
  way.z = goal.z - eye.z;
  return reachPanes(game, eye, way, 1).distance >= 1 && reachCars(game, eye, way, 1) >= 1;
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
  goal.y = player.y + (isHit ? chestHeight : between(0.6, 2, random));
  goal.z = player.z - Math.sin(bot.yaw) * miss;
  addTracer(game, bot, goal, true);
  if (!isHit) return;
  const shelter = game.riding ? vehicleRules[game.riding.kind].shelter : 1;
  hurtPlayer(game, Math.max(1, Math.round(level.damage * shelter)));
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
  settle(bot, seconds);
  walk(
    bot,
    (awayX * ahead - awayZ * side) * step,
    (awayZ * ahead + awayX * side) * step,
    game.vehicles,
  );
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
  const level = readBattleLevel(game.left, game.difficulty);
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
