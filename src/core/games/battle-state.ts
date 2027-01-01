import { type GunName, type CarriedGun } from "./battle-guns";
import { type Spot, type Point } from "./battle-map";
import { type Pane } from "./battle-openings";
import { type Zone } from "./battle-zone";
import { type Difficulty, type Random } from "./games";

export interface Soldier extends Spot {
  y: number;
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
  detourFor: number;
  returnIn: number;
  hasReturned: boolean;
  alertFor: number;
  seenFor: number;
  isSeeing: boolean;
  foe: Soldier | undefined;
  aimHeight: number;
  threat: Soldier | undefined;
  coverFor: number;
  coverAgainIn: number;
  calmFor: number;
  medkits: number;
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
  y: number;
  gun: CarriedGun;
  isThere: boolean;
}

export interface Loot extends Spot {
  y: number;
  readonly magazines: number;
  readonly life: number;
  isThere: boolean;
  backIn: number;
}

export type SupplyKind = "bag" | "medkit" | "drink";

export interface Supply extends Point {
  readonly level: number;
  readonly kind: SupplyKind;
  isThere: boolean;
}

export type VehicleKind = "car" | "bicycle";

export interface Vehicle extends Spot {
  readonly kind: VehicleKind;
  yaw: number;
  speed: number;
  steer: number;
  travelled: number;
}

export interface BattleGame {
  readonly difficulty: Difficulty;
  readonly player: Soldier;
  readonly bots: readonly Bot[];
  readonly zone: Zone;
  readonly camera: Point;
  readonly tracers: readonly Tracer[];
  readonly puffs: readonly Puff[];
  readonly loot: readonly Loot[];
  readonly groundGuns: readonly GroundGun[];
  readonly vehicles: readonly Vehicle[];
  readonly panes: readonly Pane[];
  isSprinting: boolean;
  isAirborne: boolean;
  rise: number;
  leftFrom: number;
  readonly supplies: readonly Supply[];
  bagLevel: number;
  medkits: number;
  drinks: number;
  riding: Vehicle | undefined;
  readonly guns: [CarriedGun, ...CarriedGun[]];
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
  kills: number;
  clock: number;
  returnIn: number;
  hasReturned: boolean;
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
  readonly isRunning?: boolean;
}

export const headHeight = 1.62;

export const highestPitch = 0.6;

export const endTime = 1.4;

export const tracerCount = 32;

export const puffCount = 24;

export const between = (low: number, high: number, random: Random): number =>
  low + random() * (high - low);

export const createPoint = (): Point => ({ x: 0, y: 0, z: 0 });

export const yawTowards = (awayX: number, awayZ: number): number => Math.atan2(-awayX, -awayZ);

export const way: Point = createPoint();

export const eye: Point = createPoint();

export const goal: Point = createPoint();

export function lookAlong(yaw: number, pitch: number): void {
  way.x = -Math.sin(yaw) * Math.cos(pitch);
  way.y = Math.sin(pitch);
  way.z = -Math.cos(yaw) * Math.cos(pitch);
}
