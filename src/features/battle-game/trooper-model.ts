import {
  AnimationMixer,
  type AnimationAction,
  type AnimationClip,
  Color,
  Group,
  type Material,
  type Matrix4,
  MathUtils,
  type Mesh,
  MeshStandardMaterial,
  type Object3D,
  Quaternion,
  type SkinnedMesh,
  Vector3,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

import type { Soldier } from "@/core/games/battle";

const file = "/models/soldier.glb";
const stridePerMetre = 2.1;
const walkPace = 1.7;
const runPace = 4.6;
const runFrom = 2.4;
const blendSpeed = 9;
const torsoTurn = -0.6;
const up = new Vector3(0, 1, 0);

export const gunShift = [0.06, -0.03, 0.18] as const;

const rightGrip = new Vector3(0.27, 1.25, -0.2);
const leftGrip = new Vector3(0.24, 1.33, -0.48);
const rightElbow = new Vector3(0.9, 0.6, 0.1);
const leftElbow = new Vector3(-0.5, 0.3, -0.3);

const [from, to, bend] = [new Vector3(), new Vector3(), new Vector3()];
const [place, reach] = [new Vector3(), new Vector3()];
const [turn, whole, parent] = [new Quaternion(), new Quaternion(), new Quaternion()];

function turnInWorld(bone: Object3D, change: Quaternion): void {
  bone.getWorldQuaternion(whole).premultiply(change);
  bone.parent?.getWorldQuaternion(parent);
  bone.quaternion.copy(parent.invert().multiply(whole));
  bone.updateWorldMatrix(false, true);
}

function pointBone(bone: Object3D, child: Object3D, target: Vector3): void {
  bone.getWorldPosition(from);
  child.getWorldPosition(to).sub(from).normalize();
  reach.copy(target).sub(from).normalize();
  turnInWorld(bone, turn.setFromUnitVectors(to, reach));
}

const isMesh = (part: Object3D): part is Mesh => "isMesh" in part;
const isSkin = (part: Object3D): part is SkinnedMesh => "isSkinnedMesh" in part;

interface Arm {
  readonly upper: Object3D;
  readonly lower: Object3D;
  readonly hand: Object3D;
}

const [shoulder, elbow, aside] = [new Vector3(), new Vector3(), new Vector3()];
const aimHint = new Vector3();

function reachFor({ upper, lower, hand }: Arm, target: Vector3, hint: Vector3): void {
  upper.getWorldPosition(shoulder);
  lower.getWorldPosition(elbow);
  const upperLength = shoulder.distanceTo(elbow);
  const lowerLength = elbow.distanceTo(hand.getWorldPosition(aside));
  bend.copy(target).sub(shoulder);
  const away = Math.min(bend.length(), (upperLength + lowerLength) * 0.999);
  bend.normalize();
  const cosine = (upperLength ** 2 + away ** 2 - lowerLength ** 2) / (2 * upperLength * away);
  const angle = Math.acos(MathUtils.clamp(cosine, -1, 1));
  aside.copy(hint).sub(shoulder);
  aside.addScaledVector(bend, -aside.dot(bend)).normalize();
  elbow
    .copy(shoulder)
    .addScaledVector(bend, Math.cos(angle) * upperLength)
    .addScaledVector(aside, Math.sin(angle) * upperLength);
  pointBone(upper, lower, elbow);
  pointBone(lower, hand, target);
}

interface Trooper {
  readonly root: Group;
  readonly pose: (soldier: Soldier, seconds: number) => void;
  readonly release: () => void;
  readonly dispose: () => void;
}

interface Source {
  readonly scene: Group;
  readonly animations: readonly AnimationClip[];
}

const findBone = (model: Object3D, name: string): Object3D => {
  const bone = model.getObjectByName(`mixamorig${name}`);
  if (bone === undefined) throw new Error(`The soldier has no ${name}`);
  return bone;
};

const findArm = (model: Object3D, side: "Left" | "Right"): Arm => ({
  upper: findBone(model, `${side}Arm`),
  lower: findBone(model, `${side}ForeArm`),
  hand: findBone(model, `${side}Hand`),
});

function createTrooper({ scene, animations }: Source, paint: Material): Trooper {
  const root = new Group();
  const model = scene;
  const skins: SkinnedMesh[] = [];
  model.traverse((part) => {
    if (!isSkin(part)) return;
    part.material = paint;
    part.frustumCulled = false;
    skins.push(part);
  });
  root.add(model);
  root.visible = false;
  const mixer = new AnimationMixer(model);
  const start = (name: string): AnimationAction => {
    const clip = animations.find((animation) => animation.name === name);
    if (clip === undefined) throw new Error(`The soldier cannot ${name}`);
    return mixer.clipAction(clip).play();
  };
  const [idle, walk, run] = [start("Idle"), start("Walk"), start("Run")];
  const [spine, neck] = [findBone(model, "Spine2"), findBone(model, "Neck")];
  const [left, right] = [findArm(model, "Left"), findArm(model, "Right")];
  let stride: number | undefined;
  let pace = 0;

  const holdGun = (): void => {
    turnInWorld(spine, turn.setFromAxisAngle(up, torsoTurn));
    turnInWorld(neck, turn.setFromAxisAngle(up, -torsoTurn));
    const hold = (arm: Arm, grip: Vector3, hint: Vector3): void => {
      reachFor(arm, root.localToWorld(place.copy(grip)), root.localToWorld(aimHint.copy(hint)));
    };
    hold(right, rightGrip, rightElbow);
    hold(left, leftGrip, leftElbow);
  };

  return {
    root,
    pose: (soldier, seconds) => {
      const moved = Math.abs(soldier.stride - (stride ?? soldier.stride)) / stridePerMetre;
      stride = soldier.stride;
      const isDown = soldier.life === 0;
      const wanted = isDown || !soldier.isMoving || seconds === 0 ? 0 : moved / seconds;
      const ease = Math.min(1, seconds * blendSpeed);
      pace += (wanted - pace) * ease;
      const walking = MathUtils.clamp(pace / walkPace, 0, 1);
      const running = MathUtils.clamp((pace - runFrom * 0.7) / (runFrom * 0.6), 0, 1);
      idle.setEffectiveWeight(1 - walking);
      walk.setEffectiveWeight(walking * (1 - running));
      run.setEffectiveWeight(walking * running);
      walk.setEffectiveTimeScale(MathUtils.clamp(pace / walkPace, 0.6, 1.6));
      run.setEffectiveTimeScale(MathUtils.clamp(pace / runPace, 0.7, 2));
      mixer.update(seconds);
      root.updateWorldMatrix(true, true);
      if (!isDown) holdGun();
    },
    release: () => {
      stride = undefined;
      pace = 0;
      root.visible = false;
    },
    dispose: () => {
      mixer.stopAllAction();
      for (const { skeleton } of skins) skeleton.dispose();
    },
  };
}

export interface OwnTrooper {
  readonly group: Group;
  readonly isReady: () => boolean;
  readonly hide: () => void;
  readonly pose: (soldier: Soldier, place: Matrix4, seconds: number) => void;
  readonly dispose: () => void;
}

const isStandard = (material: Material): material is MeshStandardMaterial =>
  material instanceof MeshStandardMaterial;

function findPaint(scene: Group): MeshStandardMaterial {
  let found: MeshStandardMaterial | undefined;
  scene.traverse((part) => {
    if (!isMesh(part)) return;
    found ??= [part.material].flat().find(isStandard);
  });
  if (found === undefined) throw new Error("The soldier has no paint");
  return found;
}

const strength = 0.75;

export function createOwnTrooper(color: string): OwnTrooper {
  const group = new Group();
  let trooper: Trooper | undefined;
  let isGone = false;
  let empty = (): void => undefined;

  const fill = (source: Source): void => {
    const paint = findPaint(source.scene);
    paint.color = new Color("white").lerp(new Color(color), strength);
    const made = createTrooper(source, paint);
    empty = () => {
      made.dispose();
      source.scene.traverse((part) => {
        if (isMesh(part)) part.geometry.dispose();
      });
      for (const texture of [paint.map, paint.normalMap]) texture?.dispose();
      paint.dispose();
    };
    trooper = made;
    group.add(made.root);
    if (isGone) empty();
  };

  const load = async (): Promise<void> => {
    try {
      fill(await new GLTFLoader().loadAsync(file));
    } catch {
      trooper = undefined;
    }
  };
  void load();

  return {
    group,
    isReady: () => trooper !== undefined,
    hide: () => {
      trooper?.release();
    },
    pose: (soldier, place, seconds) => {
      if (trooper === undefined) return;
      trooper.root.visible = true;
      place.decompose(trooper.root.position, trooper.root.quaternion, trooper.root.scale);
      trooper.pose(soldier, seconds);
    },
    dispose: () => {
      isGone = true;
      empty();
    },
  };
}
