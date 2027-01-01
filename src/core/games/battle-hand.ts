import { type CarriedGun, type GunRules, gunRules } from "./battle-guns";
import { type BattleGame, type GroundGun } from "./battle-state";

const switchTime = 0.4;

const takeReach = 2;

export function readGun({ guns, slot }: BattleGame): CarriedGun {
  return guns[slot] ?? guns[0];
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
  if (slot === game.slot || game.guns[slot] === undefined || game.player.life === 0) return;
  game.slot = slot;
  holdGun(game);
}

export function findGroundGun({ groundGuns, player }: BattleGame): GroundGun | undefined {
  let nearest: GroundGun | undefined;
  let reach = takeReach;
  for (const item of groundGuns) {
    if (!item.isThere) continue;
    if (Math.abs(item.y - player.y) >= 1) continue;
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
  if (game.guns.length === 1) {
    game.guns.push(gun);
    game.slot = 1;
    found.isThere = false;
    holdGun(game);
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
