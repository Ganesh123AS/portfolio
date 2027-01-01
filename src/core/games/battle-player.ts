import { scopedFrom, gunRules } from "./battle-guns";
import { fly, isStoppedByGlass } from "./battle-jump";
import { readPace } from "./battle-land";
import { castRay, floorAt, hitsStair, keepClear } from "./battle-map";
import { reachPanes } from "./battle-openings";
import {
  type BattleGame,
  highestPitch,
  headHeight,
  lookAlong,
  way,
  eye,
  type Soldier,
  type Orders,
  type Vehicle,
} from "./battle-state";
import { losePlayer } from "./battle-return";
import { keepFromCars, reachCars } from "./battle-vehicles";
import { fullLife } from "./life";

const soldierRadius = 0.45;

const playerSpeed = 6.4;

const aimingSpeed = 3.6;

const sprintSpeed = 13;

const houseLootBack = 40;

const lootReach = 1.4;

const fallSpeed = 12;

const sameFloor = 1;

const seats = {
  car: { back: 7.4, up: 1.5 },
  bicycle: { back: 4.4, up: 0.6 },
} as const;

export function turnPlayer(game: BattleGame, yaw: number, pitch: number): void {
  if (game.player.life === 0) return;
  game.player.yaw += yaw;
  game.pitch = Math.min(highestPitch, Math.max(-highestPitch, game.pitch + pitch));
}

export function placeCamera(game: BattleGame): void {
  const { player, pitch, camera, isAiming, zoom, riding } = game;
  if (zoom >= scopedFrom) {
    camera.x = player.x;
    camera.y = player.y + headHeight;
    camera.z = player.z;
    return;
  }
  const seat = riding && seats[riding.kind];
  const back = seat?.back ?? (isAiming ? 1.7 : 3.3);
  const side = seat ? 0 : isAiming ? 0.55 : 0.7;
  lookAlong(player.yaw, pitch);
  const awayX = Math.cos(player.yaw) * side - way.x * back;
  const awayY = (seat?.up ?? 0.3) - way.y * back;
  const awayZ = -Math.sin(player.yaw) * side - way.z * back;
  eye.x = player.x;
  eye.y = player.y + headHeight;
  eye.z = player.z;
  way.x = awayX;
  way.y = awayY;
  way.z = awayZ;
  const solid = reachPanes(game, eye, way, castRay(eye, way, 1.12)).distance;
  const free = reachCars(game, eye, way, solid);
  const share = Math.max(0.05, Math.min(1, free - 0.12));
  camera.x = eye.x + awayX * share;
  camera.y = Math.max(0.3, eye.y + awayY * share);
  camera.z = eye.z + awayZ * share;
}

export function settle(soldier: Soldier, seconds: number): void {
  const floor = floorAt(soldier.x, soldier.z, soldier.y);
  soldier.y = Math.max(floor, soldier.y - fallSpeed * seconds);
}

export function walk(
  soldier: Soldier,
  moveX: number,
  moveZ: number,
  vehicles: readonly Vehicle[],
  isTucked = false,
): void {
  const { x, z } = soldier;
  soldier.x += moveX;
  soldier.z += moveZ;
  soldier.stride += Math.hypot(moveX, moveZ) * 2.1;
  keepFromCars(soldier, soldierRadius, vehicles);
  keepClear(soldier, soldierRadius, soldier.y, isTucked);
  if (hitsStair(soldier.x, soldier.z, soldier.y)) Object.assign(soldier, { x, z });
  soldier.y = Math.max(soldier.y, floorAt(soldier.x, soldier.z, soldier.y));
}

export function movePlayer(game: BattleGame, { moveX, moveY }: Orders, seconds: number): void {
  const { player, isAiming, isSprinting, vehicles } = game;
  const damage = fly(game, seconds);
  if (damage > 0) hurtPlayer(game, damage);
  const ahead = isSprinting ? 1 : moveY;
  const length = Math.hypot(moveX, ahead);
  player.isMoving = length > 0.1 && player.life > 0;
  if (!player.isMoving) return;
  const speed = isAiming ? aimingSpeed : isSprinting ? sprintSpeed : playerSpeed;
  const pace = readPace(player.x, player.z);
  const step = (speed * pace * seconds) / Math.max(1, length);
  const [sin, cos] = [Math.sin(player.yaw), Math.cos(player.yaw)];
  const { x, z } = player;
  const [awayX, awayZ] = [(cos * moveX - sin * ahead) * step, (-sin * moveX - cos * ahead) * step];
  walk(player, awayX, awayZ, vehicles, game.isAirborne);
  if (isStoppedByGlass(game)) Object.assign(player, { x, z });
}

export function hurtPlayer(game: BattleGame, amount: number): void {
  const { player } = game;
  if (player.life === 0 || game.isWon) return;
  const damage = Math.min(player.life, amount);
  player.life -= damage;
  game.lastDamage = damage;
  game.hits += 1;
  if (player.life > 0) return;
  player.isMoving = false;
  losePlayer(game);
}

export function takeLoot(game: BattleGame, seconds: number): void {
  const { loot, player } = game;
  for (const item of loot) {
    if (!item.isThere) {
      if (item.backIn === 0) continue;
      item.backIn = Math.max(0, item.backIn - seconds);
      item.isThere = item.backIn === 0;
      continue;
    }
    if (Math.abs(item.y - player.y) >= sameFloor) continue;
    if (Math.hypot(item.x - player.x, item.z - player.z) > lootReach) continue;
    item.isThere = false;
    if (item.life === 0) item.backIn = houseLootBack;
    player.life = Math.min(fullLife, player.life + item.life);
    for (const gun of game.guns) gun.spare += gunRules[gun.name].magazine * item.magazines;
    game.lastLoot = item;
    game.lootTaken += 1;
  }
}
