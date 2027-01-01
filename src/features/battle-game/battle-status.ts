import { type BattleGame, findGroundGun, findVehicle, type VehicleKind } from "@/core/games/battle";
import { countToShrink } from "@/core/games/battle-zone";
import { type CarriedGun, type GunName, loadGun } from "@/core/games/battle-guns";
import { botCount } from "@/core/games/battle-levels";
import { fullLife } from "@/core/games/life";

export interface BattleStatus {
  readonly life: number;
  readonly hits: number;
  readonly lastDamage: number;
  readonly left: number;
  readonly guns: readonly Readonly<CarriedGun>[];
  readonly slot: number;
  readonly nearGun: GunName | undefined;
  readonly nearVehicle: VehicleKind | undefined;
  readonly riding: VehicleKind | undefined;
  readonly speed: number;
  readonly zoom: number;
  readonly lootTaken: number;
  readonly lootLife: number;
  readonly isReloading: boolean;
  readonly shotsLanded: number;
  readonly isOutside: boolean;
  readonly isSprinting: boolean;
  readonly bagLevel: number;
  readonly returnIn: number;
  readonly kills: number;
  readonly shrinkIn: number;
  readonly medkits: number;
  readonly drinks: number;
  readonly isWon: boolean;
}

export const newStatus: BattleStatus = {
  life: fullLife,
  hits: 0,
  lastDamage: 0,
  left: botCount,
  guns: [loadGun("m416", 0)],
  slot: 0,
  nearGun: undefined,
  nearVehicle: undefined,
  riding: undefined,
  speed: 0,
  zoom: 1,
  lootTaken: 0,
  lootLife: 0,
  isReloading: false,
  shotsLanded: 0,
  isOutside: false,
  isSprinting: false,
  bagLevel: 1,
  returnIn: 0,
  kills: 0,
  shrinkIn: 0,
  medkits: 0,
  drinks: 0,
  isWon: false,
};

const toKilometres = 3.6;

const hasSameGuns = (shown: BattleStatus, { guns }: BattleGame): boolean =>
  shown.guns.length === guns.length &&
  guns.every((gun, index) => {
    const old = shown.guns[index];
    return old?.name === gun.name && old.ammo === gun.ammo && old.spare === gun.spare;
  });

export function updateStatus(shown: BattleStatus, game: BattleGame): BattleStatus {
  const riding = game.riding?.kind;
  const nearGun = riding ? undefined : findGroundGun(game)?.gun.name;
  const nearVehicle = riding ? undefined : findVehicle(game)?.kind;
  const speed = Math.round(Math.abs(game.riding?.speed ?? 0) * toKilometres);
  const isSame =
    shown.life === game.player.life &&
    shown.hits === game.hits &&
    shown.left === game.left &&
    shown.slot === game.slot &&
    shown.nearGun === nearGun &&
    shown.nearVehicle === nearVehicle &&
    shown.riding === riding &&
    shown.speed === speed &&
    shown.zoom === game.zoom &&
    shown.lootTaken === game.lootTaken &&
    shown.isReloading === game.reloadFor > 0 &&
    shown.shotsLanded === game.shotsLanded &&
    shown.isOutside === game.outsideFor > 0 &&
    shown.isWon === game.isWon &&
    shown.isSprinting === game.isSprinting &&
    shown.bagLevel === game.bagLevel &&
    shown.kills === game.kills &&
    shown.shrinkIn === countToShrink(game.zone) &&
    shown.returnIn === Math.ceil(game.returnIn) &&
    shown.medkits === game.medkits &&
    shown.drinks === game.drinks &&
    hasSameGuns(shown, game);
  if (isSame) return shown;
  return {
    life: game.player.life,
    hits: game.hits,
    lastDamage: game.lastDamage,
    left: game.left,
    guns: game.guns.map((gun) => ({ ...gun })),
    slot: game.slot,
    nearGun,
    nearVehicle,
    riding,
    speed,
    zoom: game.zoom,
    lootTaken: game.lootTaken,
    lootLife: game.lastLoot.life,
    isReloading: game.reloadFor > 0,
    shotsLanded: game.shotsLanded,
    isOutside: game.outsideFor > 0,
    isWon: game.isWon,
    isSprinting: game.isSprinting,
    bagLevel: game.bagLevel,
    kills: game.kills,
    shrinkIn: countToShrink(game.zone),
    returnIn: Math.ceil(game.returnIn),
    medkits: game.medkits,
    drinks: game.drinks,
  };
}
